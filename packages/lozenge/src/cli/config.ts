import { readFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'

export const SOURCE_KEYS = ['heroicons', 'lucide', 'material', 'phosphor', 'radix', 'simple-icons', 'tabler'] as const

export type SourceKey = (typeof SOURCE_KEYS)[number]

export type Config = {
	root: string
	icons: Record<SourceKey, string[]>
	local: string | undefined
	sprite: string
	types: string
}

const OTHER_KEYS = ['local', 'sprite', 'types']

export const ICON_NAME: RegExp = /^[a-z0-9]+(-[a-z0-9]+)*$/

function iconNames(value: unknown, key: SourceKey, configPath: string): string[] {
	if (value === undefined) return []
	if (!Array.isArray(value)) throw new Error(`${configPath}: "${key}" must be an array of icon names`)
	for (const name of value) {
		if (typeof name !== 'string' || !ICON_NAME.test(name)) {
			throw new Error(`${configPath}: "${key}" has an invalid icon name ${JSON.stringify(name)}, expected kebab-case`)
		}
	}
	return [...new Set<string>(value)].sort()
}

function path(value: unknown, key: string, kind: string, configPath: string): string {
	if (typeof value !== 'string' || value === '') throw new Error(`${configPath}: "${key}" must be a ${kind} path`)
	return resolve(dirname(configPath), value)
}

export function parseConfig(raw: unknown, configPath: string): Config {
	if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
		throw new Error(`${configPath}: must hold a JSON object`)
	}
	const entries = raw as Record<string, unknown>
	const known: string[] = [...SOURCE_KEYS, ...OTHER_KEYS]
	const unknown = Object.keys(entries).filter(key => !known.includes(key))
	if (unknown.length > 0) {
		throw new Error(`${configPath}: unknown key ${unknown.join(', ')}, expected ${known.join(', ')}`)
	}
	return {
		root: dirname(configPath),
		icons: Object.fromEntries(
			SOURCE_KEYS.map(key => [key, iconNames(entries[key], key, configPath)]),
		) as Config['icons'],
		local: entries.local === undefined ? undefined : path(entries.local, 'local', 'directory', configPath),
		sprite: path(entries.sprite, 'sprite', 'file', configPath),
		types: path(entries.types, 'types', 'file', configPath),
	}
}

export async function loadConfig(configPath: string): Promise<Config> {
	let content: string
	try {
		content = await readFile(configPath, 'utf8')
	} catch {
		throw new Error(`${configPath}: config file not found`)
	}
	let raw: unknown
	try {
		raw = JSON.parse(content)
	} catch {
		throw new Error(`${configPath}: is not valid JSON`)
	}
	return parseConfig(raw, configPath)
}
