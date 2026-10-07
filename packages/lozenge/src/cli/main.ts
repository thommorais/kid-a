#!/usr/bin/env node
import { resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { clackPrompter } from './adapters/clack-prompter.ts'
import { runNodeCommand } from './adapters/node-command-runner.ts'
import { nodeFileSystem } from './adapters/node-file-system.ts'
import { locateNodePackage } from './adapters/node-package-locator.ts'
import { runCli } from './application/cli.ts'
import { libraries } from './domain/libraries/index.ts'
import { fail, ok, type Result } from './domain/result.ts'

const HELP = `Usage: lozenge [init] [--config <path>]

  lozenge       Builds the SVG sprite and the icon name types described by the config file.
  lozenge init  Asks which icon libraries you want, writes a starter config, installs them and builds.

Options:
  -c, --config <path>  Config file (default: lozenge.config.json)
  -h, --help           Show this help`

const COMMANDS = { generate: 'generate', init: 'init' } as const

const run = runCli({
	fileSystem: nodeFileSystem,
	locatePackage: locateNodePackage,
	libraries,
	prompter: clackPrompter,
	runCommand: runNodeCommand,
	userAgent: process.env.npm_config_user_agent,
})

const isInteractive = (): boolean =>
	process.stdin.isTTY === true && process.stdout.isTTY === true && process.env.CI === undefined

const start = async (): Promise<Result<string>> => {
	const { values, positionals } = parseArgs({
		allowPositionals: true,
		options: {
			config: { type: 'string', short: 'c', default: 'lozenge.config.json' },
			help: { type: 'boolean', short: 'h', default: false },
		},
	})
	if (values.help) return ok(HELP)

	const [name = COMMANDS.generate, ...extra] = positionals
	if (extra.length > 0 || !(name in COMMANDS)) return fail(`unknown command ${positionals.join(' ')}, see --help`)

	return run({
		command: COMMANDS[name as keyof typeof COMMANDS],
		configPath: resolve(values.config),
		interactive: isInteractive(),
	})
}

const report = (result: Result<string>): void => {
	if (!result.ok) {
		process.stderr.write(`lozenge: ${result.error}\n`)
		process.exitCode = 1
		return
	}
	if (result.value !== '') process.stdout.write(`${result.value}\n`)
}

const messageOf = (error: unknown): string => (error instanceof Error ? error.message : String(error))

report(await start().catch((error: unknown) => fail(messageOf(error))))
