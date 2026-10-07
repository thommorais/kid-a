import type { Project } from '../domain/config.ts'
import { describeCommand } from '../domain/package-manager.ts'
import { ok, type Result } from '../domain/result.ts'
import type { CliPorts } from './cli-ports.ts'
import { detectPackageManager } from './detect-package-manager.ts'
import { installCommands, runAll } from './install.ts'

type EnsureLibraries = (project: Project) => Promise<Result<null>>

const ensureLibraries =
	(ports: CliPorts): EnsureLibraries =>
	async project => {
		const missing = ports.libraries
			.filter(library => project.icons[library.key].length > 0)
			.filter(library => ports.locatePackage(library.packageName, project.root) === undefined)
		if (missing.length === 0) return ok(null)

		const detected = await detectPackageManager(ports)(project.root)
		const commands = installCommands(detected, {
			dependencies: [],
			devDependencies: missing.map(library => library.packageName),
		})
		const names = missing.map(library => library.name).join(', ')
		const agreed = await ports.prompter.confirm(
			`${names} not installed. Run \`${commands.map(describeCommand).join(' && ')}\`?`,
			true,
		)
		return agreed === true ? runAll(ports.runCommand, commands, project.root) : ok(null)
	}

export { ensureLibraries }
export type { EnsureLibraries }
