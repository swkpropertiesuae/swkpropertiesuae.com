/**
 * Reference-counted body scroll lock shared across modals, drawers and mobile navigation.
 * Prevents nested/overlapping overlays from capturing `overflow: "hidden"` as the "previous"
 * state and leaving the page permanently unscrollable when dismissed out of order.
 */
let activeLocks = 0;
let savedOverflow = "";

export function acquireBodyScrollLock(): () => void {
  if (typeof document === "undefined") return () => {};
  if (activeLocks === 0) {
    savedOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }
  activeLocks += 1;

  let released = false;
  return () => {
    if (released) return;
    released = true;
    activeLocks = Math.max(0, activeLocks - 1);
    if (activeLocks === 0 && typeof document !== "undefined") {
      document.body.style.overflow = savedOverflow;
      savedOverflow = "";
    }
  };
}
