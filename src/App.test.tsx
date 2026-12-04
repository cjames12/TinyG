// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi, beforeEach } from "vitest";
import App from "./App";
import { playFeedback } from "./game/feedback";
import { useGameStore } from "./game/gameStore";

vi.mock("./game/feedback", () => ({
  playFeedback: vi.fn(),
}));

// Matched sources stay in the DOM (disabled) after the snap animation, so pick only playable ones.
function unmatchedSources(): HTMLElement[] {
  return screen
    .getAllByRole("button", { name: /^Select / })
    .filter((button) => !button.hasAttribute("disabled"));
}

beforeEach(() => {
  vi.clearAllMocks();
  useGameStore.setState(
    { ...useGameStore.getInitialState(), animatingShapes: new Set(), shakingTargets: new Set() },
    true,
  );
  useGameStore.getState().initializeRound();
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("Shape Sorter interactions", () => {
  it("ignores target taps when no shape is selected", () => {
    render(<App />);
    const target = screen.getAllByRole("button", { name: /silhouette target$/ })[0]!;
    const announcementBefore = screen.getByRole("status").textContent;

    fireEvent.click(target);

    expect(playFeedback).not.toHaveBeenCalled();
    expect(target.classList.contains("is-shaking")).toBe(false);
    expect(screen.getByRole("status").textContent).toBe(announcementBefore);
    expect(useGameStore.getState().state).toBe("selecting");
  });

  it("switches selection between shapes and clears it on re-tap", () => {
    render(<App />);
    const [first, second] = unmatchedSources();

    fireEvent.click(first!);
    fireEvent.click(second!);
    expect(first!.getAttribute("aria-pressed")).toBe("false");
    expect(second!.getAttribute("aria-pressed")).toBe("true");

    fireEvent.click(second!);
    expect(second!.getAttribute("aria-pressed")).toBe("false");
    expect(useGameStore.getState().round.selectedShape).toBeNull();
  });

  it("matches when the correct target is tapped while a mismatched target is still shaking", () => {
    render(<App />);

    const source = screen.getAllByRole("button", { name: /^Select / })[0]!;
    const shape = source.getAttribute("aria-label")!.replace("Select ", "");
    const wrongTarget = screen
      .getAllByRole("button", { name: /silhouette target$/ })
      .find((button) => button.getAttribute("aria-label") !== `${shape} silhouette target`)!;

    const correctTarget = screen.getByRole("button", { name: `${shape} silhouette target` });
    const shapeId = correctTarget.getAttribute("data-shape-id");

    fireEvent.click(source);
    fireEvent.click(wrongTarget);
    expect(playFeedback).toHaveBeenLastCalledWith("mismatch");
    expect(useGameStore.getState().shakingTargets.size).toBe(1);

    fireEvent.click(correctTarget);

    expect(playFeedback).toHaveBeenLastCalledWith("correct");
    expect(useGameStore.getState().round.matchedShapes).toContain(shapeId);
    expect(screen.getByRole("button", { name: `${shape} silhouette matched` })).toBeDefined();
    expect(screen.getByRole("status").textContent).toBe(`${shape} matched.`);
    expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("1");
  });

  it("dispatches the correct feedback for matching and mismatching taps", async () => {
    render(<App />);
    
    await waitFor(() => {
      expect(screen.queryAllByRole("button", { name: /^Select / }).length).toBeGreaterThanOrEqual(6);
    }, { timeout: 3000 });

    const firstSource = screen.getAllByRole("button", { name: /^Select / })[0]!;
    const firstShape = firstSource.getAttribute("aria-label")!.replace("Select ", "");

    fireEvent.click(firstSource);
    fireEvent.click(
      screen.getByRole("button", { name: `${firstShape} silhouette target` }),
    );

    expect(playFeedback).toHaveBeenCalledWith("correct");
    expect(
      screen.getByRole("button", { name: `${firstShape} silhouette matched` }),
    ).toBeDefined();
    // The next selection happens while the match animation is still running.
    expect(useGameStore.getState().state).toBe("animating");

    const nextSource = unmatchedSources()[0];
    const nextShape = nextSource.getAttribute("aria-label")!.replace("Select ", "");
    const wrongTarget = screen
      .getAllByRole("button", { name: /silhouette target$/ })
      .find((button) => button.getAttribute("aria-label") !== `${nextShape} silhouette target`);

    expect(wrongTarget).toBeDefined();
    fireEvent.click(nextSource);
    fireEvent.click(wrongTarget!);

    expect(playFeedback).toHaveBeenNthCalledWith(2, "mismatch");
    // After mismatch, shape should remain selected for immediate retry
    expect(nextSource.getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("status").textContent).toBe(
      "Not a match. Try a different silhouette.",
    );
    expect(
      screen.getByRole("progressbar").getAttribute("aria-valuenow"),
    ).toBe("1");
  });

  it("plays feedback sound when shapes match", () => {
    render(<App />);

    const firstSource = screen.getAllByRole("button", { name: /^Select / })[0];
    const firstShape = firstSource.getAttribute("aria-label")!.replace("Select ", "");

    fireEvent.click(firstSource);
    fireEvent.click(
      screen.getByRole("button", { name: `${firstShape} silhouette target` }),
    );

    expect(playFeedback).toHaveBeenCalledWith("correct");
  });

  it("animates matched shape to silhouette position with is-matched class", () => {
    render(<App />);

    const firstSource = screen.getAllByRole("button", { name: /^Select / })[0];
    const firstShape = firstSource.getAttribute("aria-label")!.replace("Select ", "");
    const silhouette = screen.getByRole("button", {
      name: `${firstShape} silhouette target`,
    });

    fireEvent.click(firstSource);
    fireEvent.click(silhouette);

    // After match, the silhouette shows as matched and the colored shape snaps onto it
    expect(silhouette.classList.contains("is-matched")).toBe(true);
    expect(silhouette.hasAttribute("disabled")).toBe(true);
    expect(firstSource.classList.contains("is-matched")).toBe(true);
    expect(firstSource.style.left).toBe(silhouette.style.left);
    expect(firstSource.style.top).toBe(silhouette.style.top);
  });

  it("prevents re-entry during matched shape animation", () => {
    render(<App />);

    const firstSource = screen.getAllByRole("button", { name: /^Select / })[0];
    const firstShape = firstSource.getAttribute("aria-label")!.replace("Select ", "");

    fireEvent.click(firstSource);
    fireEvent.click(
      screen.getByRole("button", { name: `${firstShape} silhouette target` }),
    );

    // After match, both the silhouette and the snapped colored shape are disabled
    const matchedSilhouette = screen.getByRole("button", {
      name: `${firstShape} silhouette matched`,
    });
    expect(matchedSilhouette.hasAttribute("disabled")).toBe(true);
    expect(matchedSilhouette.classList.contains("is-matched")).toBe(true);
    expect(firstSource.hasAttribute("disabled")).toBe(true);

    fireEvent.click(firstSource);
    fireEvent.click(matchedSilhouette);
    expect(playFeedback).toHaveBeenCalledTimes(1);
    expect(useGameStore.getState().round.selectedShape).toBeNull();
  });

  it("supports keyboard selection, completion, and auto-advance", async () => {
    const user = userEvent.setup();
    render(<App />);

    const firstSource = screen.getAllByRole("button", { name: /^Select / })[0];
    async function activateWithKeyboard(button: HTMLElement) {
      for (let tab = 0; tab < 20 && document.activeElement !== button; tab += 1) {
        await user.tab();
      }

      expect(document.activeElement).toBe(button);
      await user.keyboard("{Enter}");
    }

    await activateWithKeyboard(firstSource);
    expect(firstSource.getAttribute("aria-pressed")).toBe("true");
    expect(firstSource.classList.contains("is-selected")).toBe(true);

    const selectedName = firstSource.getAttribute("aria-label")!.replace("Select ", "");
    await activateWithKeyboard(
      screen.getByRole("button", { name: `${selectedName} silhouette target` }),
    );

    const totalShapes = useGameStore.getState().round.shapes.length;
    for (let match = 1; match < totalShapes; match += 1) {
      const source = unmatchedSources()[0];
      const shapeName = source.getAttribute("aria-label")!.replace("Select ", "");
      await activateWithKeyboard(source);
      await activateWithKeyboard(
        screen.getByRole("button", { name: `${shapeName} silhouette target` }),
      );
    }

    expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe(String(totalShapes));
    await waitFor(
      () => expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("0"),
      { timeout: 3000 },
    );
    expect(useGameStore.getState().roundNumber).toBe(2);
    expect(useGameStore.getState().state).toBe("selecting");
    const log = useGameStore.getState().stateLog;
    expect(log.at(-2)).toMatchObject({ to: "roundComplete", action: "attemptMatch" });
    expect(log.at(-1)).toEqual({ from: "roundComplete", to: "selecting", action: "advanceToNextRound" });
  }, 10000);

  it("applies shake animation class to target silhouette on mismatch", () => {
    render(<App />);

    // Select the first shape
    const firstSource = screen.getAllByRole("button", { name: /^Select / })[0];
    const firstShape = firstSource.getAttribute("aria-label")!.replace("Select ", "");

    fireEvent.click(firstSource);

    // Find a target that doesn't match
    const wrongTarget = screen
      .getAllByRole("button", { name: /silhouette target$/ })
      .find((button) => !button.getAttribute("aria-label")?.includes(firstShape));

    expect(wrongTarget).toBeDefined();

    // Tap the wrong target
    fireEvent.click(wrongTarget!);

    // Verify the target has the shake animation class
    expect(wrongTarget?.classList.contains("is-shaking")).toBe(true);
  });

  it("removes shake animation class after animation duration", async () => {
    vi.useFakeTimers();

    render(<App />);

    const firstSource = screen.getAllByRole("button", { name: /^Select / })[0];
    const firstShape = firstSource.getAttribute("aria-label")!.replace("Select ", "");

    fireEvent.click(firstSource);

    const wrongTarget = screen
      .getAllByRole("button", { name: /silhouette target$/ })
      .find((button) => !button.getAttribute("aria-label")?.includes(firstShape));

    expect(wrongTarget).toBeDefined();
    fireEvent.click(wrongTarget!);

    // Animation class should be applied
    expect(wrongTarget?.classList.contains("is-shaking")).toBe(true);

    // Fast-forward through the 400ms animation duration
    await act(async () => {
      vi.advanceTimersByTime(400);
    });

    // Animation class should be removed
    expect(wrongTarget?.classList.contains("is-shaking")).toBe(false);

    vi.useRealTimers();
  });

  it("prevents repeated clicks during shake animation", () => {
    render(<App />);

    const firstSource = screen.getAllByRole("button", { name: /^Select / })[0];
    const firstShape = firstSource.getAttribute("aria-label")!.replace("Select ", "");

    fireEvent.click(firstSource);

    const wrongTarget = screen
      .getAllByRole("button", { name: /silhouette target$/ })
      .find((button) => !button.getAttribute("aria-label")?.includes(firstShape));

    expect(wrongTarget).toBeDefined();

    // Click once to trigger mismatch
    fireEvent.click(wrongTarget!);
    expect(playFeedback).toHaveBeenCalledWith("mismatch");

    const callCountAfterFirst = vi.mocked(playFeedback).mock.calls.length;

    // Try to click again while animating
    fireEvent.click(wrongTarget!);

    // Should not trigger another mismatch sound
    expect(vi.mocked(playFeedback).mock.calls.length).toBe(callCountAfterFirst);
  });

  it("allows retry with same selected shape after mismatch", () => {
    render(<App />);

    const firstSource = screen.getAllByRole("button", { name: /^Select / })[0];
    const firstShape = firstSource.getAttribute("aria-label")!.replace("Select ", "");

    fireEvent.click(firstSource);
    expect(firstSource.getAttribute("aria-pressed")).toBe("true");

    // Tap wrong target
    const wrongTarget = screen
      .getAllByRole("button", { name: /silhouette target$/ })
      .find((button) => !button.getAttribute("aria-label")?.includes(firstShape));

    fireEvent.click(wrongTarget!);
    expect(playFeedback).toHaveBeenCalledWith("mismatch");

    // Shape should still be selected for retry
    expect(firstSource.getAttribute("aria-pressed")).toBe("true");
    expect(firstSource.classList.contains("is-selected")).toBe(true);

    // Can tap correct target now
    const correctTarget = screen.getByRole("button", {
      name: `${firstShape} silhouette target`,
    });

    fireEvent.click(correctTarget);
    expect(playFeedback).toHaveBeenCalledWith("correct");
  });

  it("handles rapid mismatch attempts without breaking state", async () => {
    vi.useFakeTimers();
    render(<App />);

    const firstSource = screen.getAllByRole("button", { name: /^Select / })[0];
    const firstShape = firstSource.getAttribute("aria-label")!.replace("Select ", "");

    fireEvent.click(firstSource);

    const wrongTarget = screen
      .getAllByRole("button", { name: /silhouette target$/ })
      .find((button) => !button.getAttribute("aria-label")?.includes(firstShape));

    // First mismatch
    fireEvent.click(wrongTarget!);
    expect(wrongTarget?.classList.contains("is-shaking")).toBe(true);

    // Try to click again immediately (should be ignored)
    fireEvent.click(wrongTarget!);

    // Advance time to clear first animation
    await act(async () => {
      vi.advanceTimersByTime(400);
    });
    expect(wrongTarget?.classList.contains("is-shaking")).toBe(false);

    // Should be able to attempt another mismatch
    fireEvent.click(wrongTarget!);
    expect(wrongTarget?.classList.contains("is-shaking")).toBe(true);

    vi.useRealTimers();
  });
});
