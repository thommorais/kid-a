import { fail, ok, type Result } from './result.ts'

type CollectionIcon = {
	body: string
	width?: number
	height?: number
}

type CollectionAlias = {
	parent: string
}

type Collection = {
	width: number
	height: number
	icons: Record<string, CollectionIcon>
	aliases: Record<string, CollectionAlias>
}

const DEFAULT_SIZE = 16

const isRecord = (value: unknown): value is Record<string, unknown> =>
	typeof value === 'object' && value !== null && !Array.isArray(value)

const isIcon = (value: unknown): value is CollectionIcon => isRecord(value) && typeof value.body === 'string'

const isAlias = (value: unknown): value is CollectionAlias => isRecord(value) && typeof value.parent === 'string'

const sizeOf = (value: unknown): number => (typeof value === 'number' ? value : DEFAULT_SIZE)

const parseCollection = (raw: unknown): Result<Collection> => {
	if (!isRecord(raw) || !isRecord(raw.icons)) return fail('is not an icon collection')

	const icons = Object.entries(raw.icons)
	if (!icons.every(([, icon]) => isIcon(icon))) return fail('holds an icon without a body')
	const aliases = Object.entries(isRecord(raw.aliases) ? raw.aliases : {}).filter(([, alias]) => isAlias(alias))

	return ok({
		width: sizeOf(raw.width),
		height: sizeOf(raw.height),
		icons: Object.fromEntries(icons) as Collection['icons'],
		aliases: Object.fromEntries(aliases) as Collection['aliases'],
	})
}

const resolveIcon = (collection: Collection, name: string, visited: string[]): CollectionIcon | undefined => {
	const icon = collection.icons[name]
	if (icon !== undefined) return icon
	const alias = collection.aliases[name]
	if (alias === undefined || visited.includes(name)) return undefined
	return resolveIcon(collection, alias.parent, [...visited, name])
}

const collectionIcon = (collection: Collection, name: string): string | undefined => {
	const icon = resolveIcon(collection, name, [])
	if (icon === undefined) return undefined
	const width = icon.width ?? collection.width
	const height = icon.height ?? collection.height
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}">${icon.body}</svg>`
}

export { collectionIcon, parseCollection }
export type { Collection }
