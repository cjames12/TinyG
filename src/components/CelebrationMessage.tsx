import { useEffect, useState } from "react";
import "../styles/celebration-message.css";

interface CelebrationMessageProps {
  show: boolean;
}

/**
 * Story 4-6: Round-End Celebration Message
 *
 * Displays "Great job!" message when round is complete.
 * - Shows for 1.5 seconds
 * - Fades out smoothly over 300ms
 * - Auto-removes from DOM after fade completes
 * - Centered horizontally and vertically
 * - Non-blocking overlay (doesn't interfere with gameplay)
 * - Responsive on mobile, tablet, and desktop
 * - Accessible with sufficient contrast
 */
export default function CelebrationMessage({ show }: CelebrationMessageProps) {
  const [isMounted, setIsMounted] = useState(show);
  const [isFadingOut, setIsFadingOut] = useState(false);

  useEffect(() => {
    if (!show) {
      // If show becomes false, immediately unmount
      setIsMounted(false);
      setIsFadingOut(false);
      return;
    }

    // Message is visible and mounted
    setIsMounted(true);
    setIsFadingOut(false);

    // Start fade-out after 1.5 seconds (1200ms after appearing, leaving 300ms for fade)
    const displayTimer = setTimeout(() => {
      setIsFadingOut(true);
    }, 1200);

    // Remove from DOM after fade-out completes (300ms)
    const removeTimer = setTimeout(() => {
      setIsMounted(false);
      setIsFadingOut(false);
    }, 1500);

    return () => {
      clearTimeout(displayTimer);
      clearTimeout(removeTimer);
    };
  }, [show]);

  if (!isMounted) {
    return null;
  }

  return (
    <div
      className={`celebration-overlay${isFadingOut ? " fade-out" : ""}`}
      aria-hidden="true"
      role="presentation"
    >
      <div className="celebration-message">Great job!</div>
    </div>
  );
}
