interface ScreenPoint {
  x: number
  y: number
}

// Greedy screen-space grouping: each item joins the first cluster whose anchor is within
// `radius` pixels. Enough for ~100 venues without adding a clustering library.
export function clusterPoints<T>(
  items: T[],
  toPoint: (item: T) => ScreenPoint,
  radius: number,
  isStandalone: (item: T) => boolean = () => false,
): T[][] {
  const clusters: { anchor: ScreenPoint; items: T[]; open: boolean }[] = []

  for (const item of items) {
    const point = toPoint(item)
    const open = !isStandalone(item)
    const near = open
      ? clusters.find((c) => c.open && Math.hypot(c.anchor.x - point.x, c.anchor.y - point.y) < radius)
      : undefined
    if (near) near.items.push(item)
    else clusters.push({ anchor: point, items: [item], open })
  }

  return clusters.map((c) => c.items)
}
