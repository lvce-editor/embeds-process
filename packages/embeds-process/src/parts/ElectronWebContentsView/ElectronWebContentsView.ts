// cspell:ignore webcontents
import type { ViewConnection } from '../ViewConnection/ViewConnection.ts'
import * as Assert from '../Assert/Assert.ts'
import * as ElectronWebContents from '../ElectronWebContents/ElectronWebContents.ts'
import * as ElectronWebContentsViewIpcState from '../ElectronWebContentsViewIpcState/ElectronWebContentsViewIpcState.ts'
import * as ParentIpc from '../MainProcess/MainProcess.ts'

const detachedRpcs = new WeakSet<object>()

// Only the retiring connection may detach its views. Removing the routing
// entries also prevents its later close event from destroying reattached views.
export const detachForHotReload = (ipc: object): readonly number[] => {
  detachedRpcs.add(ipc)
  const ids: number[] = []
  for (const [id, owner] of ElectronWebContentsViewIpcState.getAll()) {
    if (owner !== ipc) {
      continue
    }
    ElectronWebContentsViewIpcState.remove(Number(id))
    ids.push(Number(id))
  }
  return ids
}

export const createWebContentsView = async (
  ipc: ViewConnection,
  restoreId: number,
  fallthroughKeyBindings: unknown,
  windowId = 0,
): Promise<number> => {
  Assert.number(restoreId)
  Assert.number(windowId)
  if (detachedRpcs.has(ipc)) {
    throw new Error('Browser connection is restarting')
  }
  const webContentsId = await ParentIpc.invoke('ElectronWebContentsView.createWebContentsView', restoreId, windowId)
  if (detachedRpcs.has(ipc)) {
    if (webContentsId !== restoreId) {
      await ParentIpc.invoke('ElectronWebContentsView.disposeWebContentsView', webContentsId)
    }
    throw new Error('Browser connection is restarting')
  }
  ElectronWebContentsViewIpcState.add(webContentsId, ipc)
  await ParentIpc.invoke('ElectronWebContentsView.attachEventListeners', webContentsId)
  await ParentIpc.invoke('ElectronWebContentsViewFunctions.setBackgroundColor', webContentsId, 'white')
  return webContentsId
}

export const disposeWebContentsView = async (id: number) => {
  await ParentIpc.invoke('ElectronWebContentsView.disposeWebContentsView', id)
  await ElectronWebContents.dispose(id)
}

export const acceptLogin = async (requestId: string, username: string, password: string) => {
  return ParentIpc.invoke('ElectronWebContentsView.acceptLogin', requestId, username, password)
}

export const cancelLogin = async (requestId: string) => {
  return ParentIpc.invoke('ElectronWebContentsView.cancelLogin', requestId)
}

export const click = async (id: number, selector: string) => {
  return ParentIpc.invoke('ElectronWebContentsViewFunctions.click', id, selector)
}

export const resizeWebContentsView = async (id: number, ...args: readonly unknown[]) => {
  return ParentIpc.invoke('ElectronWebContentsViewFunctions.resizeBrowserView', id, ...args)
}

export const capturePage = async (id: number) => {
  return ParentIpc.invoke('ElectronWebContentsViewFunctions.capturePage', id)
}

export const setIframeSrc = async (id: number, ...args: readonly unknown[]) => {
  return ParentIpc.invoke('ElectronWebContentsViewFunctions.setIframeSrc', id, ...args)
}

export const setIframeSrcFallback = async (id: number, ...args: readonly unknown[]) => {
  return ParentIpc.invoke('ElectronWebContentsViewFunctions.setIframeSrcFallback', id, ...args)
}

export const setAudioMuted = async (id: number, muted: boolean) => {
  return ParentIpc.invoke('ElectronWebContentsViewFunctions.setAudioMuted', id, muted)
}

export const setFallthroughKeyBindings = async (id: number, ...args: readonly unknown[]) => {
  return ParentIpc.invoke('ElectronWebContentsViewFunctions.setFallthroughKeyBindings', id, ...args)
}

export const getStats = async (id: number, ...args: readonly unknown[]) => {
  return ParentIpc.invoke('ElectronWebContentsViewFunctions.getStats', id, ...args)
}

export const getDomTree = async (id: number) => {
  return ParentIpc.invoke('ElectronWebContentsViewFunctions.getDomTree', id)
}

export const insertCss = async (id: number, css: string) => {
  return ParentIpc.invoke('ElectronWebContentsViewFunctions.insertCss', id, css)
}

export const insertJavaScript = async (id: number, code: string, userGesture = false) => {
  return ParentIpc.invoke('ElectronWebContentsViewFunctions.insertJavaScript', id, code, userGesture)
}

export const show = async (id: number, ...args: readonly unknown[]) => {
  return ParentIpc.invoke('ElectronWebContentsViewFunctions.show', id, ...args)
}

export const hide = async (id: number, ...args: readonly unknown[]) => {
  return ParentIpc.invoke('ElectronWebContentsViewFunctions.hide', id, ...args)
}

export const setZoomLevel = (id: number, zoomLevel: number) => {
  return ElectronWebContents.setZoomLevel(id, zoomLevel)
}

export const toggleDevTools = (id: number) => {
  return ElectronWebContents.toggleDevTools(id)
}

const forwardIpcEvent =
  (key: string) =>
  (id: number, ...args: readonly unknown[]) => {
    const ipc = ElectronWebContentsViewIpcState.get(id)
    if (!ipc) {
      return
    }
    ipc.send(key, id, ...args)
  }

export const handleAudioStateChanged = forwardIpcEvent('ElectronWebContentsView.handleAudioStateChanged')

export const handleDidNavigate = forwardIpcEvent('ElectronWebContentsView.handleDidNavigate')

export const handlePageFaviconUpdated = forwardIpcEvent('ElectronWebContentsView.handlePageFaviconUpdated')

export const handleTitleUpdated = forwardIpcEvent('ElectronWebContentsView.handleTitleUpdated')

export const handleWillNavigate = forwardIpcEvent('ElectronWebContentsView.handleWillNavigate')

export const handleWindowOpen = (id: number, childId: number, url: string, disposition: string) => {
  const ipc = ElectronWebContentsViewIpcState.get(id)
  if (!ipc) {
    return
  }
  ElectronWebContentsViewIpcState.add(childId, ipc)
  ipc.send('ElectronWebContentsView.handleWindowOpen', id, childId, url, disposition)
}

export const handleContextMenu = forwardIpcEvent('ElectronWebContentsView.handleContextMenu')

export const handleKeyBinding = forwardIpcEvent('ElectronWebContentsView.handleKeyBinding')

export const handleLogin = forwardIpcEvent('ElectronWebContentsView.handleLogin')

export const handleBrowserViewDestroyed = (id: number) => {
  const ipc = ElectronWebContentsViewIpcState.get(id)
  ElectronWebContentsViewIpcState.remove(id)
  if (!ipc) {
    return
  }
  ipc.send('ElectronWebContentsView.handleBrowserViewDestroyed', id)
}

export const pressKey = (id: number, keyCode: string, modifiers: string[]): Promise<void> => {
  return ParentIpc.invoke('ElectronWebContentsViewFunctions.pressKey', id, keyCode, modifiers)
}
