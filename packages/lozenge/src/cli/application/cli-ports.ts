import type { RunCommand } from '../ports/command-runner.ts'
import type { Prompter } from '../ports/prompter.ts'
import type { Ports } from './generate.ts'

type CliPorts = Ports & {
	prompter: Prompter
	runCommand: RunCommand
	userAgent: string | undefined
}

type CliRequest = {
	command: 'generate' | 'init'
	configPath: string
	interactive: boolean
}

export type { CliPorts, CliRequest }
