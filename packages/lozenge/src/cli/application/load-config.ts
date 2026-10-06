import { parseConfig, type Project } from '../domain/config.ts'
import { parseJson } from '../domain/json.ts'
import { fail, ok, type Result } from '../domain/result.ts'
import type { FileSystem } from '../ports/file-system.ts'

type LoadConfig = (path: string) => Promise<Result<Project>>

const loadConfig =
	(fileSystem: FileSystem): LoadConfig =>
	async path => {
		const content = await fileSystem.readText(path)
		if (content === undefined) return fail(`${path}: config file not found`)

		const raw = parseJson(content)
		if (!raw.ok) return fail(`${path}: ${raw.error}`)
		const config = parseConfig(raw.value)
		if (!config.ok) return fail(`${path}: ${config.error}`)

		const root = fileSystem.directoryOf(path)
		const { icons, local, sprite, types } = config.value
		return ok({
			root,
			icons,
			local: local === undefined ? undefined : fileSystem.resolve(root, local),
			sprite: fileSystem.resolve(root, sprite),
			types: fileSystem.resolve(root, types),
		})
	}

export { loadConfig }
export type { LoadConfig }
