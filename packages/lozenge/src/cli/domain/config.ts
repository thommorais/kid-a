import { isIconName } from './icon.ts'
import { LIBRARY_KEYS, type LibraryKey } from './library.ts'
import { all, fail, ok, type Result } from './result.ts'

type Config = {
	icons: Record<LibraryKey, string[]>
	local: string | undefined
	sprite: string
	types: string
}

type Project = Config & {
	root: string
}

const KNOWN_KEYS: string[] = [...LIBRARY_KEYS, 'local', 'sprite', 'types']

const isRecord = (value: unknown): value is Record<string, unknown> =>
	typeof value === 'object' && value !== null && !Array.isArray(value)

const isValidName = (value: unknown): boolean => typeof value === 'string' && isIconName(value)

const iconNames = (value: unknown, key: LibraryKey): Result<string[]> => {
	if (value === undefined) return ok([])
	if (!Array.isArray(value)) return fail(`"${key}" must be an array of icon names`)
	const invalid = value.findIndex(name => !isValidName(name))
	if (invalid !== -1) {
		return fail(`"${key}" has an invalid icon name ${JSON.stringify(value[invalid])}, expected kebab-case`)
	}
	return ok([...new Set<string>(value)].sort())
}

const path = (value: unknown, key: string, kind: string): Result<string> =>
	typeof value === 'string' && value !== '' ? ok(value) : fail(`"${key}" must be a ${kind} path`)

const optionalPath = (value: unknown, key: string, kind: string): Result<string | undefined> =>
	value === undefined ? ok(undefined) : path(value, key, kind)

const parseConfig = (raw: unknown): Result<Config> => {
	if (!isRecord(raw)) return fail('must hold a JSON object')
	if ('radix' in raw) return fail('Replace the "radix" key with a supported library or a local SVG directory.')

	const unknown = Object.keys(raw).filter(key => !KNOWN_KEYS.includes(key))
	if (unknown.length > 0) return fail(`unknown key ${unknown.join(', ')}, expected ${KNOWN_KEYS.join(', ')}`)

	const names = all(LIBRARY_KEYS.map(key => iconNames(raw[key], key)))
	if (!names.ok) return names
	const local = optionalPath(raw.local, 'local', 'directory')
	if (!local.ok) return local
	const sprite = path(raw.sprite, 'sprite', 'file')
	if (!sprite.ok) return sprite
	const types = path(raw.types, 'types', 'file')
	if (!types.ok) return types

	return ok({
		icons: Object.fromEntries(LIBRARY_KEYS.map((key, index) => [key, names.value[index] ?? []])) as Config['icons'],
		local: local.value,
		sprite: sprite.value,
		types: types.value,
	})
}

export { parseConfig }
export type { Config, Project }
