import { existsSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { LocatePackage } from '../ports/package-locator.ts'

const ownDirectory = dirname(fileURLToPath(import.meta.url))

const searchFrom = (packageName: string, directory: string): string | undefined => {
	const paths = createRequire(join(directory, 'package.json')).resolve.paths(packageName) ?? []
	return paths.map(path => join(path, packageName)).find(candidate => existsSync(join(candidate, 'package.json')))
}

const locateNodePackage: LocatePackage = (packageName, projectDirectory) =>
	searchFrom(packageName, projectDirectory) ?? searchFrom(packageName, ownDirectory)

export { locateNodePackage }
