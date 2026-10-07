import type { CliPorts } from '../application/cli-ports.ts'
import { libraries } from '../domain/libraries/index.ts'
import { ok } from '../domain/result.ts'
import { memoryFileSystem } from './memory-file-system.ts'
import { scriptedPrompter, type Script } from './scripted-prompter.ts'

type Workbench = {
	ports: CliPorts
	read: (path: string) => string | undefined
	messages: () => string[]
	commands: () => string[]
}

type Setup = {
	files?: Record<string, string>
	script?: Script
	installed?: string[]
	userAgent?: string
}

const svg = '<svg viewBox="0 0 24 24"><path d="M0 0" /></svg>'

const lucideFiles = {
	'/modules/lucide-static/icons/search.svg': svg,
	'/modules/lucide-static/icons/trash.svg': svg,
	'/modules/lucide-static/icons/x.svg': svg,
}

const workbench = ({ files = {}, script = {}, installed = [], userAgent }: Setup = {}): Workbench => {
	const memory = memoryFileSystem({ ...lucideFiles, ...files })
	const scripted = scriptedPrompter(script)
	const available = new Set(installed)
	const commands: string[] = []

	return {
		read: memory.read,
		messages: scripted.messages,
		commands: () => commands,
		ports: {
			fileSystem: memory.fileSystem,
			locatePackage: packageName => (available.has(packageName) ? `/modules/${packageName}` : undefined),
			libraries,
			prompter: scripted.prompter,
			userAgent,
			runCommand: async (command, args) => {
				commands.push([command, ...args].join(' '))
				for (const argument of args) available.add(argument.replace(/^npm:/, ''))
				return ok(null)
			},
		},
	}
}

export { workbench }
export type { Workbench }
