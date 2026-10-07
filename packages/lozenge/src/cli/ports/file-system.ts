type FileSystem = {
	readText: (path: string) => Promise<string | undefined>
	writeText: (path: string, content: string) => Promise<void>
	listFiles: (directory: string) => Promise<string[] | undefined>
	resolve: (...segments: string[]) => string
	directoryOf: (path: string) => string
	relative: (from: string, to: string) => string
}

export type { FileSystem }
