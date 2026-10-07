import { installCommand, type Command } from '../domain/package-manager.ts'
import { ok, type Result } from '../domain/result.ts'
import type { RunCommand } from '../ports/command-runner.ts'
import type { Detected } from './detect-package-manager.ts'

type InstallPlan = {
	dependencies: string[]
	devDependencies: string[]
}

const installCommands = ({ manager, workspaceRoot }: Detected, plan: InstallPlan): Command[] => [
	...(plan.dependencies.length > 0 ? [installCommand(manager, plan.dependencies, { dev: false, workspaceRoot })] : []),
	...(plan.devDependencies.length > 0
		? [installCommand(manager, plan.devDependencies, { dev: true, workspaceRoot })]
		: []),
]

const runAll = async (runCommand: RunCommand, commands: Command[], directory: string): Promise<Result<null>> => {
	const [first, ...rest] = commands
	if (first === undefined) return ok(null)
	const result = await runCommand(first.command, first.args, directory)
	return result.ok ? runAll(runCommand, rest, directory) : result
}

export { installCommands, runAll }
export type { InstallPlan }
