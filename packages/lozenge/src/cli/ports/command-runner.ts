import type { Result } from '../domain/result.ts'

type RunCommand = (command: string, args: string[], directory: string) => Promise<Result<null>>

export type { RunCommand }
