import type { Rpc } from '@lvce-editor/rpc'

export interface MessagePortHandler {
  readonly targetMessagePort: (handle: unknown, message: unknown) => Promise<Rpc>
  readonly upgradeMessagePort: (handle: unknown, message: unknown) => Readonly<{ type: string }>
}

export const handleIncomingIpcMessagePort = async (module: MessagePortHandler, handle: unknown, message: unknown) => {
  const target = await module.targetMessagePort(handle, message)
  const response = module.upgradeMessagePort(handle, message)
  return { response, target }
}
