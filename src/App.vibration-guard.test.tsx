// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App";
import { playFeedback } from "./game/feedback";
import { useGameStore } from "./game/gameStore";

vi.mock("./game/feedback", () => ({
  playFeedback: vi.fn(),
}));

describe("Vibration guard", () => {
  let vibrate: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.clearAllMocks();
    useGameStore.setState({ isMuted: false, showSettings: false });
    vibrate = vi.fn(() => true);
    Object.defineProperty(navigator, "vibrate", {
      value: vibrate,
      configurable: true,
      writable: true,
    });
  });

  afterEach(() => {
    cleanup();
    delete (navigator as { vibrate?: unknown }).vibrate;
  });

  it("never calls navigator.vibrate on mismatch or match", async () => {
    render(<App />);

    await waitFor(() => {
      expect(screen.queryAllByRole("button", { name: /^Select / }).length).toBeGreaterThan(1);
    });

    const source = screen.getAllByRole("button", { name: /^Select / })[0]!;
    const shape = source.getAttribute("aria-label")!.replace("Select ", "");
    const wrongTarget = screen
      .getAllByRole("button", { name: /silhouette target$/ })
      .find((button) => button.getAttribute("aria-label") !== `${shape} silhouette target`)!;

    fireEvent.click(source);
    fireEvent.click(wrongTarget);
    expect(playFeedback).toHaveBeenCalledWith("mismatch");
    expect(wrongTarget.classList.contains("is-shaking")).toBe(true);

    await waitFor(() => {
      expect(wrongTarget.classList.contains("is-shaking")).toBe(false);
    });

    expect(source.getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: `${shape} silhouette target` }));
    expect(playFeedback).toHaveBeenCalledWith("correct");

    expect(vibrate).not.toHaveBeenCalled();
  });
});
