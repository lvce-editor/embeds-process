import type { Rpc } from '@lvce-editor/rpc'

type Invoke = (method: string, ...params: readonly never[]) => unknown

interface TestRpcOptions {
  readonly invoke: Invoke
  readonly invokeAndTransfer?: Invoke
}

export const createTestRpc = ({ invoke, invokeAndTransfer = invoke }: TestRpcOptions): Rpc => ({
  dispose: (): Promise<void> => Promise.resolve(),
  invoke: async (method: string, ...params: readonly unknown[]): Promise<unknown> => invoke(method, ...(params as readonly never[])),
  invokeAndTransfer: async (method: string, ...params: readonly unknown[]): Promise<unknown> =>
    invokeAndTransfer(method, ...(params as readonly never[])),
  send: (method: string, ...params: readonly unknown[]): void => {
    invoke(method, ...(params as readonly never[]))
  },
})
