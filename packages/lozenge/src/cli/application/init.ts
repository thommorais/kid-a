import type { Library, LibraryKey } from '../domain/library.ts'
import { parseJson } from '../domain/json.ts'
import { declaredPackages, parseManifest } from '../domain/manifest.ts'
import { describeCommand } from '../domain/package-manager.ts'
import { fail, ok, type Result } from '../domain/result.ts'
import { starterConfig, STARTER_ICONS } from '../domain/starter.ts'
import type { CliPorts } from './cli-ports.ts'
import { detectPackageManager } from './detect-package-manager.ts'
import { generate } from './generate.ts'
import { installCommands, runAll } from './install.ts'
import { loadConfig } from './load-config.ts'

type InitRequest = {
	directory: string
	configPath: string
	interactive: boolean
}

type Init = (request: InitRequest) => Promise<Result<string>>

const REQUIRED_PACKAGES = ['@journ/lozenge', 'react']
const DEFAULT_SPRITE = 'public/icons/sprite.svg'
const DEFAULT_TYPES = 'src/icons.gen.ts'
const PUBLIC_DIRECTORY = 'public/'

const spriteUrl = (sprite: string): string =>
	`/${sprite.startsWith(PUBLIC_DIRECTORY) ? sprite.slice(PUBLIC_DIRECTORY.length) : sprite}`

const exampleIcon = (chosen: Library[]): string => {
	const [library] = chosen
	return library === undefined ? '' : `${library.prefix}:${STARTER_ICONS[library.key][0]}`
}

const readDeclared = async (ports: CliPorts, directory: string): Promise<Result<string[]>> => {
	const path = ports.fileSystem.resolve(directory, 'package.json')
	const content = await ports.fileSystem.readText(path)
	if (content === undefined) return fail(`${path} not found, run \`lozenge init\` from your app directory`)
	const raw = parseJson(content)
	if (!raw.ok) return fail(`${path}: ${raw.error}`)
	const manifest = parseManifest(raw.value)
	return manifest.ok ? ok(declaredPackages(manifest.value)) : fail(`${path}: ${manifest.error}`)
}

const stop = (ports: CliPorts): Result<string> => {
	ports.prompter.outro('Nothing changed.')
	return ok('')
}

const init =
	(ports: CliPorts): Init =>
	async ({ directory, configPath, interactive }) => {
		if (!interactive) return fail('`lozenge init` asks questions, so it needs an interactive terminal')
		const declared = await readDeclared(ports, directory)
		if (!declared.ok) return declared

		const { fileSystem, prompter } = ports
		prompter.intro('lozenge')

		const existing = await fileSystem.readText(configPath)
		if (existing !== undefined) {
			const replace = await prompter.confirm(`${fileSystem.relative(directory, configPath)} exists. Replace it?`, false)
			if (replace !== true) return stop(ports)
		}

		const keys = await prompter.chooseMany<LibraryKey>(
			'Which icon libraries do you want?',
			ports.libraries.map(library => ({ value: library.key, label: library.name, hint: library.packageName })),
		)
		if (keys === undefined) return stop(ports)
		const sprite = await prompter.askText('Where should the sprite go? Your app must serve it.', DEFAULT_SPRITE)
		if (sprite === undefined) return stop(ports)
		const types = await prompter.askText('Where should the icon name types go?', DEFAULT_TYPES)
		if (types === undefined) return stop(ports)

		await fileSystem.writeText(configPath, starterConfig(keys, sprite, types))
		prompter.info(`Wrote ${fileSystem.relative(directory, configPath)}`)

		const chosen = ports.libraries.filter(library => keys.includes(library.key))
		const commands = installCommands(await detectPackageManager(ports)(directory), {
			dependencies: REQUIRED_PACKAGES.filter(name => !declared.value.includes(name)),
			devDependencies: chosen.map(library => library.packageName).filter(name => !declared.value.includes(name)),
		})
		if (commands.length > 0) {
			const described = commands.map(describeCommand).join(' && ')
			const agreed = await prompter.confirm(`Run \`${described}\`?`, true)
			if (agreed !== true) {
				prompter.outro(`Skipped the install. Run \`${described}\`, then \`lozenge\`.`)
				return ok('')
			}
			const installed = await runAll(ports.runCommand, commands, directory)
			if (!installed.ok) return installed
		}

		const project = await loadConfig(fileSystem)(configPath)
		if (!project.ok) return project
		const generated = await generate(ports)(project.value)
		if (!generated.ok) return generated

		prompter.outro(
			`${generated.value.icons} icons in ${sprite}. Render <IconSprites src='${spriteUrl(sprite)}' /> once, then <Icon name='${exampleIcon(chosen)}' />.`,
		)
		return ok('')
	}

export { init }
export type { Init, InitRequest }
