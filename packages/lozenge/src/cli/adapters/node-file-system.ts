import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, relative, resolve } from 'node:path'
import type { FileSystem } from '../ports/file-system.ts'

const isMissing = (error: unknown): boolean => (error as NodeJS.ErrnoException).code === 'ENOENT'

const orUndefinedWhenMissing = async <T>(read: () => Promise<T>): Promise<T | undefined> => {
	try {
		return await read()
	} catch (error) {
		if (isMissing(error)) return undefined
		throw error
	}
}

const nodeFileSystem: FileSystem = {
	readText: path => orUndefinedWhenMissing(() => readFile(path, 'utf8')),
	writeText: async (path, content) => {
		await mkdir(dirname(path), { recursive: true })
		await writeFile(path, content, 'utf8')
	},
	listFiles: directory => orUndefinedWhenMissing(() => readdir(directory)),
	resolve,
	directoryOf: dirname,
	relative,
}

export { nodeFileSystem }
