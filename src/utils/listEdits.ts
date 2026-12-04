export function replaceItem<T>(list: T[], index: number, item: T): T[] {
  return list.map((current, i) => (i === index ? item : current))
}

export function removeItem<T>(list: T[], index: number): T[] {
  return list.filter((_, i) => i !== index)
}

export function moveItem<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length) return list
  const next = removeItem(list, from)
  next.splice(to, 0, list[from])
  return next
}
