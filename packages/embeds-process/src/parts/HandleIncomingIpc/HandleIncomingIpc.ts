import * as ApplyIncomingIpcResponse from '../ApplyIncomingIpcResponse/ApplyIncomingIpcResponse.ts'
import * as Assert from '../Assert/Assert.ts'
import * as HandleIncomingIpcMessagePort from '../HandleIncomingIpcMessagePort/HandleIncomingIpcMessagePort.ts'
import * as HandleIpcModule from '../HandleIpcModule/HandleIpcModule.ts'

export const handleIncomingIpc = async (ipcId: number, handle: unknown, message: unknown) => {
  Assert.number(ipcId)
  const module = HandleIpcModule.getModule(ipcId)
  const { response, target } = await HandleIncomingIpcMessagePort.handleIncomingIpcMessagePort(module, handle, message)
  await ApplyIncomingIpcResponse.applyIncomingIpcResponse(target, response, ipcId)
}
