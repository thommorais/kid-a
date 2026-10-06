#!/usr/bin/env node
import { relative, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { nodeFileSystem } from './adapters/node-file-system.ts'
import { locateNodePackage } from './adapters/node-package-locator.ts'
import { openReactComponents } from './adapters/react-component-renderer.ts'
import { generate, type GenerateResult } from './application/generate.ts'
import { loadConfig } from './application/load-config.ts'
import type { Project } from './domain/config.ts'
import { libraries } from './domain/libraries/index.ts'
import { fail, ok, type Result } from './domain/result.ts'

const HELP = `Usage: lozenge [--config <path>]

Builds the SVG sprite and the icon name types described by the config file.

Options:
  -c, --config <path>  Config file (default: lozenge.config.json)
  -h, --help           Show this help
`

const loadProject = loadConfig(nodeFileSystem)

const generateIcons = generate({
	fileSystem: nodeFileSystem,
	locatePackage: locateNodePackage,
	openComponents: openReactComponents,
	libraries,
})

const describe = (project: Project, result: GenerateResult): string => {
	const written = [
		...(result.spriteChanged ? [project.sprite] : []),
		...(result.typesChanged ? [project.types] : []),
	].map(path => relative(process.cwd(), path))
	const outcome = written.length > 0 ? `wrote ${written.join(', ')}` : 'up to date'
	return `lozenge: ${result.icons} icons, ${outcome}\n`
}

const run = async (): Promise<Result<string>> => {
	const { values } = parseArgs({
		options: {
			config: { type: 'string', short: 'c', default: 'lozenge.config.json' },
			help: { type: 'boolean', short: 'h', default: false },
		},
	})
	if (values.help) return ok(HELP)

	const project = await loadProject(resolve(values.config))
	if (!project.ok) return project
	const result = await generateIcons(project.value)
	return result.ok ? ok(describe(project.value, result.value)) : result
}

const report = (result: Result<string>): void => {
	if (result.ok) {
		process.stdout.write(result.value)
		return
	}
	process.stderr.write(`lozenge: ${result.error}\n`)
	process.exitCode = 1
}

const messageOf = (error: unknown): string => (error instanceof Error ? error.message : String(error))

report(await run().catch((error: unknown) => fail(messageOf(error))))
