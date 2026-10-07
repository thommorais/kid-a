import type { Project } from '../domain/config.ts'
import { fail, ok, type Result } from '../domain/result.ts'
import type { CliPorts, CliRequest } from './cli-ports.ts'
import { ensureLibraries } from './ensure-libraries.ts'
import { generate, type GenerateResult } from './generate.ts'
import { init } from './init.ts'
import { loadConfig } from './load-config.ts'

type RunCli = (request: CliRequest) => Promise<Result<string>>

const describe = (ports: CliPorts, project: Project, result: GenerateResult): string => {
	const written = [
		...(result.spriteChanged ? [project.sprite] : []),
		...(result.typesChanged ? [project.types] : []),
	].map(path => ports.fileSystem.relative(project.root, path))
	const outcome = written.length > 0 ? `wrote ${written.join(', ')}` : 'up to date'
	return `lozenge: ${result.icons} icons, ${outcome}`
}

const runCli =
	(ports: CliPorts): RunCli =>
	async ({ command, configPath, interactive }) => {
		const directory = ports.fileSystem.directoryOf(configPath)
		const startWizard = (): Promise<Result<string>> => init(ports)({ directory, configPath, interactive })
		if (command === 'init') return startWizard()

		if ((await ports.fileSystem.readText(configPath)) === undefined) {
			const missing = fail(`${configPath}: config file not found, run \`lozenge init\` to create one`)
			if (!interactive) return missing
			const agreed = await ports.prompter.confirm('No lozenge config here. Set one up now?', true)
			return agreed === true ? startWizard() : missing
		}

		const project = await loadConfig(ports.fileSystem)(configPath)
		if (!project.ok) return project
		if (interactive) {
			const ensured = await ensureLibraries(ports)(project.value)
			if (!ensured.ok) return ensured
		}
		const result = await generate(ports)(project.value)
		return result.ok ? ok(describe(ports, project.value, result.value)) : result
	}

export { runCli }
export type { RunCli }
