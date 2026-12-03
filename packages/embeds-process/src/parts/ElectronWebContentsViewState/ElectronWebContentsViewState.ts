const webContentViews: Record<number, number> = Object.create(null)

export const add = (id: number): void => {
  webContentViews[id] = id
}

export const remove = (id: number): void => {
  delete webContentViews[id]
}

export const getAll = (): readonly number[] => {
  return Object.values(webContentViews)
}
