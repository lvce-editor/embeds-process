import type { ViewConnection } from '../ViewConnection/ViewConnection.ts'

const ipcMap: Record<number, ViewConnection> = Object.create(null)

export const add = (id: number, ipc: ViewConnection): void => {
  ipcMap[id] = ipc
}

export const get = (id: number): ViewConnection | undefined => {
  return ipcMap[id]
}

export const remove = (id: number): void => {
  delete ipcMap[id]
}

export const getAll = (): readonly [string, ViewConnection][] => {
  return Object.entries(ipcMap)
}

export const clear = (): void => {
  for (const id of Object.keys(ipcMap)) {
    delete ipcMap[Number(id)]
  }
}
