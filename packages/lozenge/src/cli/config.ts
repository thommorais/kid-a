import { readFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'

export type Config = {
	lucide: string[]
	sprite: string
	types: string
}

const ICON_NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/

function iconNames(value: unknown, configPath: string): string[] {
	if (!Array.isArray(value)) throw new Error(`${configPath}: "lucide" must be an array of icon names`)
	for (const name of value) {
		if (typeof name !== 'string' || !ICON_NAME.test(name)) {
			throw new Error(`${configPath}: "lucide" has an invalid icon name ${JSON.stringify(name)}, expected kebab-case`)
		}
	}
	return [...new Set<string>(value)].sort()
}

function outputPath(value: unknown, key: string, configPath: string): string {
	if (typeof value !== 'string' || value === '') throw new Error(`${configPath}: "${key}" must be a file path`)
	return resolve(dirname(configPath), value)
}

export function parseConfig(raw: unknown, configPath: string): Config {
	if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
		throw new Error(`${configPath}: must hold a JSON object`)
	}
	const { lucide, sprite, types } = raw as Record<string, unknown>
	return {
		lucide: iconNames(lucide, configPath),
		sprite: outputPath(sprite, 'sprite', configPath),
		types: outputPath(types, 'types', configPath),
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
