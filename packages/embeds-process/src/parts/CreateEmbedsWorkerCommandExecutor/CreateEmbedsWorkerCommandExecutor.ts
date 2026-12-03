export type IpcCommandExecutor = (method: string, ...params: readonly unknown[]) => unknown

type CommandMap = Readonly<Record<string, unknown>>

const createWebContentsViewCommand = 'ElectronWebContentsView.createWebContentsView'

export const createEmbedsWorkerCommandExecutor = (rpc: object, commandMap: CommandMap): IpcCommandExecutor => {
  return (method: string, ...params: readonly unknown[]): unknown => {
    type Command = (...params: readonly unknown[]) => unknown
    const command = commandMap[method] as Command | undefined
    if (!command) {
      throw new Error(`Command not found ${method}`)
    }
    if (method === createWebContentsViewCommand || method === 'ElectronWebContentsView.detachForHotReload') {
      return command(rpc, ...params)
    }
    return command(...params)
  }
}
