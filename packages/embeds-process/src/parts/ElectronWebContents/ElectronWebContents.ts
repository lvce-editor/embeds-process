// cspell:ignore webcontents
import * as ElectronWebContentsViewIpcState from '../ElectronWebContentsViewIpcState/ElectronWebContentsViewIpcState.ts'
import * as ElectronWebContentsViewState from '../ElectronWebContentsViewState/ElectronWebContentsViewState.ts'
import * as ParentIpc from '../MainProcess/MainProcess.ts'
import { VError } from '../VError/VError.ts'

export const dispose = async (id: number): Promise<void> => {
  try {
    await ParentIpc.invoke('ElectronWebContents.dispose', id)
  } catch (error) {
    throw new VError(error, `Failed to dispose webcontents`)
  }
}

export const callFunction = (webContentsId: number, method: string, ...params: readonly unknown[]) => {
  return ParentIpc.invoke(`ElectronWebContents.callFunction`, webContentsId, method, ...params)
}

export const focus = (webContentsId: number) => {
  return callFunction(webContentsId, 'focus')
}

export const openDevtools = (webContentsId: number) => {
  return callFunction(webContentsId, 'openDevTools')
}

export const toggleDevTools = (webContentsId: number) => {
  return callFunction(webContentsId, 'toggleDevTools')
}

export const setZoomLevel = (webContentsId: number, zoomLevel: number) => {
  return callFunction(webContentsId, 'setZoomLevel', zoomLevel)
}

export const reload = (webContentsId: number) => {
  return callFunction(webContentsId, 'reload')
}

export const forward = (webContentsId: number) => {
  return callFunction(webContentsId, 'goForward')
}

export const backward = (webContentsId: number) => {
  return callFunction(webContentsId, 'goBack')
}

export const inspectElement = (webContentsId: number, x: number, y: number) => {
  return callFunction(webContentsId, `inspectElement`, x, y)
}

export const handleWindowOpen = (webContentsId: number, url: unknown) => {
  // TODO
}

const forwardEvent = (method: string, webContentsId: number, ...params: readonly unknown[]) => {
  const ipc = ElectronWebContentsViewIpcState.get(webContentsId)
  if (!ipc) {
    // eslint-disable-next-line  no-console
    console.log(`[shared-process] no ipc for webcontents ${webContentsId}`)
    return
  }
  ipc.send(`SimpleBrowser.${method}`, ...params)
}

export const handleWillNavigate = (id: number, ...args: readonly unknown[]) => {
  return forwardEvent('handleWillNavigate', id, ...args)
}

export const handleDidNavigate = (id: number, ...args: readonly unknown[]) => {
  return forwardEvent('handleDidNavigate', id, ...args)
}

export const handleContextMenu = (id: number, ...args: readonly unknown[]) => {
  return forwardEvent('handleContextMenu', id, ...args)
}

export const handleTitleUpdated = (id: number, ...args: readonly unknown[]) => {
  return forwardEvent('handleTitleUpdated', id, ...args)
}

export const handleKeyBinding = (id: number, ...args: readonly unknown[]) => {
  forwardEvent('handleKeyBinding', id, ...args)
}

export const handleWebContentsViewDestroyed = (id: number) => {
  ElectronWebContentsViewState.remove(id)
  ElectronWebContentsViewIpcState.remove(id)
}
