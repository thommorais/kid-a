import { existsSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ownDir = dirname(fileURLToPath(import.meta.url))

/** Looks in the project first, then next to lozenge itself, which is where npx installs optional peers. */
export function locate(packageName: string, projectDir: string): string | undefined {
	for (const from of [projectDir, ownDir]) {
		const paths = createRequire(join(from, 'package.json')).resolve.paths(packageName) ?? []
		const found = paths.map(path => join(path, packageName)).find(dir => existsSync(join(dir, 'package.json')))
		if (found) return found
	}
	return undefined
}
