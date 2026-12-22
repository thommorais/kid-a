export type TraceStatus = 'pending' | 'running' | 'done' | 'error' | 'skipped' | 'denied'

export type ToolState =
	| 'input-streaming'
	| 'input-available'
	| 'approval-requested'
	| 'approval-responded'
	| 'output-available'
	| 'output-error'
	| 'output-denied'
export type ToolApproval = { id: string; approved?: boolean }

/** `streaming` is `false` once the stream ended, so a call still waiting for output counts as failed. */
export const toolStatus = (state: ToolState, approval?: ToolApproval, streaming?: boolean): TraceStatus => {
	switch (state) {
		case 'output-available':
			return 'done'
		case 'output-error':
			return 'error'
		case 'output-denied':
			return 'denied'
		case 'approval-requested':
			return 'pending'
		case 'approval-responded':
			return approval?.approved ? 'running' : 'denied'
		default:
			return streaming === false ? 'error' : 'running'
	}
}

export const formatToolValue = (value: unknown): string => {
	if (typeof value === 'string') return value
	try {
		return JSON.stringify(value, null, 2) ?? String(value)
	} catch {
		return 'Unable to display value'
	}
}

export type TestCase = { name: string; status: 'passed' | 'failed' | 'skipped'; error?: string }
export type TestSuite = { name: string; tests: readonly TestCase[] }
export type TestCounts = { passed: number; failed: number; skipped: number; total: number }

export const countTests = (tests: readonly TestCase[]): TestCounts => {
	const count = (status: TestCase['status']) => tests.filter(test => test.status === status).length
	return { passed: count('passed'), failed: count('failed'), skipped: count('skipped'), total: tests.length }
}

export const testStatus = (test: TestCase): TraceStatus =>
	test.status === 'passed' ? 'done' : test.status === 'failed' ? 'error' : 'skipped'

export type StackFrame = { text: string; url?: string; external?: boolean }
export type Stack = {
	message: string
	details: string
	frames: readonly StackFrame[]
	appFrames: readonly StackFrame[]
	frameworkFrames: readonly StackFrame[]
}

export const isExternalFrame = (frame: StackFrame): boolean => frame.external ?? frame.text.includes('node_modules')

/** Without given frames, every line after the first counts as a frame. */
export const parseStack = (error: string, given?: readonly StackFrame[]): Stack => {
	const [message = '', ...rest] = error.split('\n')
	const frames = given ?? rest.map((text): StackFrame => ({ text }))
	return {
		message,
		details: given ? error : message,
		frames,
		appFrames: frames.filter(frame => !isExternalFrame(frame)),
		frameworkFrames: frames.filter(isExternalFrame),
	}
}

export const safeUrl = (url: string): string | undefined => {
	try {
		const parsed = new URL(url, 'https://localhost/')
		if (parsed.protocol === 'http:' || parsed.protocol === 'https:') return url
	} catch {
		return undefined
	}
	return undefined
}

export const sourceName = (url: string): string => {
	try {
		return new URL(url).hostname || url
	} catch {
		return url
	}
}

export type Source = { url: string; title?: string; description?: string }

/** The first of each URL, without unsafe links. */
export const uniqueSources = (sources: readonly Source[]): Source[] => {
	const first = new Map<string, Source>()
	for (const source of sources) if (safeUrl(source.url) && !first.has(source.url)) first.set(source.url, source)
	return [...first.values()]
}

export const formatBytes = (bytes: number): string => {
	if (bytes < 1024) return `${bytes} B`
	if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
	return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

/** Whole percent between 0 and 100. A zero limit counts as no usage. */
export const usagePercent = (used: number, limit: number): number =>
	limit > 0 ? Math.max(0, Math.min(100, Math.round((100 * used) / limit))) : 0

export type FileNode = {
	path: string
	name?: string
	children?: readonly FileNode[]
	status?: 'added' | 'modified' | 'deleted'
}

export const fileName = (node: FileNode): string => node.name ?? node.path.split('/').pop() ?? node.path
