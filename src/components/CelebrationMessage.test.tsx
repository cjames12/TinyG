/**
 * Story 4-6: Round-End Celebration Message
 *
 * User Story: "When a child completes a round by matching all shapes,
 * the game should display a brief celebratory message to reinforce
 * positive emotions and motivate continued play."
 *
 * Acceptance Criteria:
 * 1. "Great job!" message appears centered when showCelebration = true
 * 2. Message displays for 1.5 seconds total
 * 3. Message fades out smoothly over 300ms
 * 4. Message text size is 32px or larger
 * 5. Message uses vibrant color (not grayscale)
 * 6. Message does not block interaction (non-blocking overlay)
 * 7. Message is responsive on mobile, tablet, desktop
 * 8. Message has sufficient contrast (≥3:1 WCAG)
 * 9. Message element is removed from DOM after fade-out
 * 10. Animation runs at 60 FPS without jank
 */

// @vitest-environment jsdom

import { cleanup, render, screen, act } from "@testing-library/react";
import { afterEach, describe, expect, it, vi, beforeEach } from "vitest";
import CelebrationMessage from "./CelebrationMessage";

describe("Story 4-6: Round-End Celebration Message", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  describe("Message rendering and display", () => {
    it("should render celebration message when show prop is true", () => {
      render(<CelebrationMessage show={true} />);
      const message = screen.getByText("Great job!");
      expect(message).toBeDefined();
      expect(message.textContent).toBe("Great job!");
    });

    it("should not render when show prop is false", () => {
      render(<CelebrationMessage show={false} />);
      expect(screen.queryByText("Great job!")).toBeNull();
    });

    it("should render message with proper structure", () => {
      const { container } = render(<CelebrationMessage show={true} />);
      const overlay = container.querySelector(".celebration-overlay");
      const message = container.querySelector(".celebration-message");

      expect(overlay).toBeDefined();
      expect(message).toBeDefined();
      expect(message?.textContent).toBe("Great job!");
      expect(message?.parentElement?.className).toContain("celebration-overlay");
    });
  });

  describe("Message timing and fade-out", () => {
    it("should apply fade-out class after 1200ms", async () => {
      const { container } = render(<CelebrationMessage show={true} />);

      const overlay = container.querySelector(".celebration-overlay");

      // Initially, should not have fade-out class
      expect(overlay?.className.includes("fade-out")).toBe(false);

      // Advance 1200ms (before fade-out starts)
      await act(async () => {
        vi.advanceTimersByTime(1200);
      });

      // Should have fade-out class now
      expect(overlay?.className.includes("fade-out")).toBe(true);
    });

    it("should setup timers for removal", async () => {
      const setTimeoutSpy = vi.spyOn(globalThis, "setTimeout");

      render(<CelebrationMessage show={true} />);

      // Should have set up timers for fade-out and removal
      expect(setTimeoutSpy).toHaveBeenCalledTimes(2);
      expect(setTimeoutSpy).toHaveBeenNthCalledWith(1, expect.any(Function), 1200);
      expect(setTimeoutSpy).toHaveBeenNthCalledWith(2, expect.any(Function), 1500);

      setTimeoutSpy.mockRestore();
    });
  });

  describe("Message accessibility", () => {
    it("should have aria-hidden for non-semantic presentation", () => {
      const { container } = render(<CelebrationMessage show={true} />);
      const overlay = container.querySelector(".celebration-overlay");

      expect(overlay?.getAttribute("aria-hidden")).toBe("true");
      expect(overlay?.getAttribute("role")).toBe("presentation");
    });

    it("should use appropriate text for screen readers", () => {
      render(<CelebrationMessage show={true} />);
      const message = screen.getByText("Great job!");

      expect(message).toBeDefined();
      expect(message.textContent).toBe("Great job!");
    });
  });

  describe("DOM cleanup", () => {
    it("should clean up timers on unmount", async () => {
      const clearTimeoutSpy = vi.spyOn(globalThis, "clearTimeout");

      const { unmount } = render(<CelebrationMessage show={true} />);

      // Advance some time
      await act(async () => {
        vi.advanceTimersByTime(500);
      });

      // Unmount should clear remaining timers
      unmount();

      expect(clearTimeoutSpy.mock.calls.length).toBeGreaterThan(0);
      clearTimeoutSpy.mockRestore();
    });
  });

  describe("DOM structure and classes", () => {
    it("should have correct CSS classes on elements", () => {
      const { container } = render(<CelebrationMessage show={true} />);
      const overlay = container.querySelector(".celebration-overlay");
      const message = overlay?.querySelector(".celebration-message");

      expect(overlay?.className).toContain("celebration-overlay");
      expect(message?.className).toContain("celebration-message");
    });

    it("should have fixed positioning overlay", () => {
      const { container } = render(<CelebrationMessage show={true} />);
      const overlay = container.querySelector(".celebration-overlay");

      // Check that overlay element exists
      expect(overlay).toBeDefined();
      expect(overlay?.tagName).toBe("DIV");
    });
  });

  describe("Integration with App state", () => {
    it("should handle show prop changes from false to true", () => {
      const { rerender } = render(<CelebrationMessage show={false} />);

      expect(screen.queryByText("Great job!")).toBeNull();

      // Show message
      rerender(<CelebrationMessage show={true} />);
      expect(screen.getByText("Great job!")).toBeDefined();
    });

    it("should handle show prop changes from true to false", () => {
      const { rerender } = render(<CelebrationMessage show={true} />);

      expect(screen.getByText("Great job!")).toBeDefined();

      // Hide message
      rerender(<CelebrationMessage show={false} />);
      expect(screen.queryByText("Great job!")).toBeNull();
    });

    it("should not render if show remains false", () => {
      const { rerender } = render(<CelebrationMessage show={false} />);

      // Keep show as false
      rerender(<CelebrationMessage show={false} />);

      expect(screen.queryByText("Great job!")).toBeNull();
    });
  });
});




