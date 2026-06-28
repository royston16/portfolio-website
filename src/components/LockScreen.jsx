import { useEffect, useRef, useState } from "react";

const LOCK_THRESHOLD = 96;
const MAX_DRAG = 260;
const TAP_THRESHOLD = 10;

const LockScreen = ({ onUnlock, time }) => {
  const [dragOffset, setDragOffset] = useState(0);
  const [dragging, setDragging] = useState(false);
  const startYRef = useRef(0);
  const dragOffsetRef = useRef(0);
  const pointerMovedRef = useRef(false);

  const handlePointerDown = (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    startYRef.current = event.clientY;
    dragOffsetRef.current = dragOffset;
    pointerMovedRef.current = false;
    setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event) => {
    if (!dragging) return;
    const delta = Math.max(0, startYRef.current - event.clientY);
    pointerMovedRef.current = Math.abs(startYRef.current - event.clientY) > TAP_THRESHOLD;
    const nextOffset = Math.min(delta, MAX_DRAG);
    dragOffsetRef.current = nextOffset;
    setDragOffset(nextOffset);
  };

  const handlePointerEnd = (event) => {
    if (!dragging) return;
    setDragging(false);

    const isTap = !pointerMovedRef.current && Math.abs(startYRef.current - event.clientY) <= TAP_THRESHOLD;

    if (dragOffsetRef.current >= LOCK_THRESHOLD || isTap) {
      const offscreen = typeof window !== "undefined" ? window.innerHeight : 900;
      dragOffsetRef.current = offscreen;
      setDragOffset(offscreen);
      window.setTimeout(() => {
        onUnlock();
      }, 280);
    } else {
      dragOffsetRef.current = 0;
      setDragOffset(0);
    }
  };

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "ArrowUp" || event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        onUnlock();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onUnlock]);

  const timeLabel = time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const dateLabel = time.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" });

  return (
    <div
      className="lock-screen"
      role="button"
      tabIndex={0}
      aria-label="Tap, swipe up, or press Arrow Up to open portfolio"
      style={{
        transform: `translateY(-${dragOffset}px)`,
        transition: dragging ? "none" : "transform 0.35s ease",
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
    >
      <div className="lock-status">
        <div className="lock-time">{timeLabel}</div>
        <div className="lock-date">{dateLabel}</div>
      </div>

      <div className="lock-hint">
        <span className="lock-bar" />
        <span className="lock-arrow" />
        <span className="lock-text">Tap or swipe up to open</span>
      </div>
    </div>
  );
};

export default LockScreen;
