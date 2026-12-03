import * as HandleIpc from '../HandleIpc/HandleIpc.ts'

export const applyIncomingIpcResponse = async (target: unknown, response: Readonly<{ type: string }>, ipcId: number) => {
  switch (response.type) {
    case 'handle':
      HandleIpc.handleIpc(target)
      break
    default:
      throw new Error('unexpected response')
  }
}
