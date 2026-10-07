import type { FileSystem } from '../ports/file-system.ts'

type MemoryFileSystem = {
	fileSystem: FileSystem
	read: (path: string) => string | undefined
}

const memoryFileSystem = (initial: Record<string, string>): MemoryFileSystem => {
	const files = new Map(Object.entries(initial))
	const directoryOf = (path: string): string => path.slice(0, path.lastIndexOf('/'))

	return {
		read: path => files.get(path),
		fileSystem: {
			readText: async path => files.get(path),
			writeText: async (path, content) => {
				files.set(path, content)
			},
			listFiles: async directory => {
				const names = [...files.keys()].filter(path => directoryOf(path) === directory)
				return names.length > 0 ? names.map(path => path.slice(directory.length + 1)) : undefined
			},
			resolve: (...segments) => segments.join('/'),
			directoryOf,
			relative: (from, to) => (to.startsWith(`${from}/`) ? to.slice(from.length + 1) : to),
		},
	}
}

export { memoryFileSystem }
export type { MemoryFileSystem }
