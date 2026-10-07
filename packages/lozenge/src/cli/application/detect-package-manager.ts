import { fromLockfiles, fromUserAgent, type PackageManager } from '../domain/package-manager.ts'
import type { FileSystem } from '../ports/file-system.ts'
import type { CliPorts } from './cli-ports.ts'

type Detected = {
	manager: PackageManager
	workspaceRoot: boolean
}

type DetectPackageManager = (directory: string) => Promise<Detected>

const WORKSPACE_FILE = 'pnpm-workspace.yaml'

const findInAncestors = async (fileSystem: FileSystem, directory: string): Promise<PackageManager | undefined> => {
	const found = fromLockfiles((await fileSystem.listFiles(directory)) ?? [])
	if (found !== undefined) return found
	const parent = fileSystem.directoryOf(directory)
	return parent === directory || parent === '' ? undefined : findInAncestors(fileSystem, parent)
}

const detectPackageManager =
	({ fileSystem, userAgent }: Pick<CliPorts, 'fileSystem' | 'userAgent'>): DetectPackageManager =>
	async directory => {
		const manager = (await findInAncestors(fileSystem, directory)) ?? fromUserAgent(userAgent) ?? 'npm'
		const files = (await fileSystem.listFiles(directory)) ?? []
		return { manager, workspaceRoot: manager === 'pnpm' && files.includes(WORKSPACE_FILE) }
	}

export { detectPackageManager }
export type { Detected, DetectPackageManager }
