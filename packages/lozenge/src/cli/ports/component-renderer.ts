import type { Result } from '../domain/result.ts'

type RenderComponent = (exportName: string) => string | undefined

type OpenComponents = (packageDirectory: string, projectDirectory: string) => Result<RenderComponent>

export type { OpenComponents, RenderComponent }
