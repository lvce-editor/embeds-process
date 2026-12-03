export interface ViewConnection {
  readonly ipc?: unknown
  readonly send: (method: string, ...args: readonly unknown[]) => void
}
