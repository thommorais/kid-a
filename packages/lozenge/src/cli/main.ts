#!/usr/bin/env node
import { relative, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { loadConfig } from './config.ts'
import { generate } from './generate.ts'
import { sources } from './sources/index.ts'
import { locate } from './sources/locate.ts'

const HELP = `Usage: lozenge [--config <path>]

Builds the SVG sprite and the icon name types described by the config file.

Options:
  -c, --config <path>  Config file (default: lozenge.config.json)
  -h, --help           Show this help
`

try {
	const { values } = parseArgs({
		options: {
			config: { type: 'string', short: 'c', default: 'lozenge.config.json' },
			help: { type: 'boolean', short: 'h', default: false },
		},
	})

	if (values.help) {
		process.stdout.write(HELP)
	} else {
		const config = await loadConfig(resolve(values.config))
		const result = await generate(config, { sources, locate })
		const written = [result.spriteChanged && config.sprite, result.typesChanged && config.types]
			.filter(path => path !== false)
			.map(path => relative(process.cwd(), path))
		const outcome = written.length > 0 ? `wrote ${written.join(', ')}` : 'up to date'
		process.stdout.write(`lozenge: ${result.icons} icons, ${outcome}\n`)
	}
} catch (error) {
	process.stderr.write(`lozenge: ${error instanceof Error ? error.message : String(error)}\n`)
	process.exitCode = 1
}
