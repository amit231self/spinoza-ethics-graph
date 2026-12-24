export interface Bounds {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface ViewportSize {
  width: number;
  height: number;
}

export interface ViewTransform {
  x: number;
  y: number;
  k: number;
}

const FIT_PADDING = 28;

// The layout's focus is centered at world coordinate (0, 0).
export function resetView({ width, height }: ViewportSize): ViewTransform {
  return { x: width / 2, y: height / 2, k: 1 };
}

export function fitView(bounds: Bounds, { width, height }: ViewportSize): ViewTransform {
  const padding = Math.min(FIT_PADDING, width / 4, height / 4);
  const k = Math.min(
    1,
    (width - 2 * padding) / (bounds.right - bounds.left),
    (height - 2 * padding) / (bounds.bottom - bounds.top),
  );
  return {
    x: width / 2 - ((bounds.left + bounds.right) / 2) * k,
    y: height / 2 - ((bounds.top + bounds.bottom) / 2) * k,
    k,
  };
}

export function revealBounds(
  bounds: Bounds,
  { width, height }: ViewportSize,
  view: ViewTransform,
): ViewTransform {
  function reveal(start: number, end: number, offset: number, size: number) {
    const pad = Math.min(10, size / 4);
    const lower = pad - start * view.k;
    const upper = size - pad - end * view.k;
    // If a zoomed card is too large to fully reveal, center it instead.
    return lower > upper ? (lower + upper) / 2 : Math.max(lower, Math.min(offset, upper));
  }
  return {
    x: reveal(bounds.left, bounds.right, view.x, width),
    y: reveal(bounds.top, bounds.bottom, view.y, height),
    k: view.k,
  };
}
