import { LIBRARY_KEYS, type LibraryKey } from './library.ts'

const STARTER_ICONS: Record<LibraryKey, string[]> = {
	heroicons: ['magnifying-glass', 'trash', 'trash-solid'],
	lucide: ['search', 'trash', 'x'],
	material: ['delete', 'delete-outlined', 'search'],
	phosphor: ['trash', 'trash-bold'],
	radix: ['cross-1', 'magnifying-glass', 'trash'],
	'simple-icons': ['github', 'npm'],
	tabler: ['search', 'trash', 'trash-filled'],
}

const entry = (key: string, value: string): string => `  ${JSON.stringify(key)}: ${value}`

const list = (names: string[]): string => `[${names.map(name => JSON.stringify(name)).join(', ')}]`

const starterConfig = (keys: LibraryKey[], sprite: string, types: string): string => {
	const chosen = LIBRARY_KEYS.filter(key => keys.includes(key))
	const entries = [
		...chosen.map(key => entry(key, list(STARTER_ICONS[key]))),
		entry('sprite', JSON.stringify(sprite)),
		entry('types', JSON.stringify(types)),
	]
	return `{\n${entries.join(',\n')}\n}\n`
}

export { STARTER_ICONS, starterConfig }
