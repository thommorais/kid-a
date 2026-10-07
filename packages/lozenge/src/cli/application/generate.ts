import { collectionIcon, parseCollection } from '../domain/collection.ts'
import type { Project } from '../domain/config.ts'
import { iconId, type Icon } from '../domain/icon.ts'
import { parseJson } from '../domain/json.ts'
import type { CollectionLibrary, FileLibrary, Library } from '../domain/library.ts'
import { localFiles } from '../domain/local.ts'
import { all, fail, ok, type Result } from '../domain/result.ts'
import { buildSprite } from '../domain/sprite.ts'
import { buildTypesFile } from '../domain/types-file.ts'
import type { FileSystem } from '../ports/file-system.ts'
import type { LocatePackage } from '../ports/package-locator.ts'

type Ports = {
	fileSystem: FileSystem
	locatePackage: LocatePackage
	libraries: Library[]
}

type GenerateResult = {
	icons: number
	spriteChanged: boolean
	typesChanged: boolean
}

type Generate = (project: Project) => Promise<Result<GenerateResult>>

type ReadIcon = (name: string) => Promise<string | undefined>

type Found = {
	icons: Icon[]
	unknown: string[]
}

const readFirst = async (fileSystem: FileSystem, paths: string[]): Promise<string | undefined> => {
	const [path, ...rest] = paths
	if (path === undefined) return undefined
	return (await fileSystem.readText(path)) ?? readFirst(fileSystem, rest)
}

const openFiles = (fileSystem: FileSystem, library: FileLibrary, packageDirectory: string): ReadIcon => {
	return async name => {
		const paths = library.candidates(name).map(candidate => fileSystem.resolve(packageDirectory, candidate))
		const svg = await readFirst(fileSystem, paths)
		return svg === undefined ? undefined : library.prepare(svg)
	}
}

const openCollection = async (
	fileSystem: FileSystem,
	library: CollectionLibrary,
	packageDirectory: string,
): Promise<Result<ReadIcon>> => {
	const path = fileSystem.resolve(packageDirectory, library.file)
	const content = await fileSystem.readText(path)
	if (content === undefined) return fail(`${path}: collection file not found`)

	const raw = parseJson(content)
	if (!raw.ok) return fail(`${path}: ${raw.error}`)
	const collection = parseCollection(raw.value)
	if (!collection.ok) return fail(`${path}: ${collection.error}`)

	return ok(async name => collectionIcon(collection.value, name))
}

const openLibrary = async (ports: Ports, library: Library, project: Project): Promise<Result<ReadIcon>> => {
	const packageDirectory = ports.locatePackage(library.packageName, project.root)
	if (packageDirectory === undefined) {
		return fail(`"${library.key}" icons need ${library.packageName} installed, add it as a dev dependency`)
	}
	return library.kind === 'collection'
		? openCollection(ports.fileSystem, library, packageDirectory)
		: ok(openFiles(ports.fileSystem, library, packageDirectory))
}

const readLibrary = async (ports: Ports, library: Library, project: Project): Promise<Result<Found>> => {
	const readIcon = await openLibrary(ports, library, project)
	if (!readIcon.ok) return readIcon

	const names = project.icons[library.key]
	const svgs = await Promise.all(names.map(readIcon.value))
	const entries = names.map((name, index) => ({ id: iconId(library.prefix, name), svg: svgs[index] }))

	return ok({
		icons: entries.flatMap(({ id, svg }) => (svg === undefined ? [] : [{ id, svg }])),
		unknown: entries.flatMap(({ id, svg }) => (svg === undefined ? [id] : [])),
	})
}

const readLocal = async (fileSystem: FileSystem, directory: string | undefined): Promise<Result<Icon[]>> => {
	if (directory === undefined) return ok([])

	const files = await fileSystem.listFiles(directory)
	if (files === undefined) return fail(`"local" directory not found: ${directory}`)
	const local = localFiles(files)
	if (!local.ok) return fail(`${local.error} in ${directory}`)

	const svgs = await Promise.all(
		local.value.map(({ file }) => fileSystem.readText(fileSystem.resolve(directory, file))),
	)
	return ok(
		local.value.flatMap(({ id }, index) => {
			const svg = svgs[index]
			return svg === undefined ? [] : [{ id, svg }]
		}),
	)
}

const writeIfChanged = async (fileSystem: FileSystem, path: string, content: string): Promise<boolean> => {
	if ((await fileSystem.readText(path)) === content) return false
	await fileSystem.writeText(path, content)
	return true
}

const generate =
	(ports: Ports): Generate =>
	async project => {
		const used = ports.libraries.filter(library => project.icons[library.key].length > 0)

		const found = all(await Promise.all(used.map(library => readLibrary(ports, library, project))))
		if (!found.ok) return found
		const unknown = found.value.flatMap(library => library.unknown)
		if (unknown.length > 0) return fail(`Unknown icons: ${unknown.join(', ')}`)

		const local = await readLocal(ports.fileSystem, project.local)
		if (!local.ok) return local

		const icons = [...found.value.flatMap(library => library.icons), ...local.value]
		const sprite = buildSprite(
			icons,
			used.map(library => library.credit),
		)
		if (!sprite.ok) return sprite
		const types = buildTypesFile(icons.map(icon => icon.id))

		const spriteChanged = await writeIfChanged(ports.fileSystem, project.sprite, sprite.value)
		const typesChanged = await writeIfChanged(ports.fileSystem, project.types, types)
		return ok({ icons: icons.length, spriteChanged, typesChanged })
	}

export { generate }
export type { Generate, GenerateResult, Ports }
