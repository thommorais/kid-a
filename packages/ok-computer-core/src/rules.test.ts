import { describe, expect, it } from 'vitest'
import {
	countTests,
	fileName,
	formatBytes,
	formatToolValue,
	parseStack,
	safeUrl,
	sourceName,
	testStatus,
	toolStatus,
	uniqueSources,
	usagePercent,
} from './rules.js'

describe('toolStatus', () => {
	it('maps each AI SDK tool state to a trace status', () => {
		expect(toolStatus('input-streaming')).toBe('running')
		expect(toolStatus('input-available', undefined, false)).toBe('error')
		expect(toolStatus('approval-requested', undefined, false)).toBe('pending')
		expect(toolStatus('approval-responded', { id: 'a', approved: true })).toBe('running')
		expect(toolStatus('approval-responded', { id: 'a', approved: false })).toBe('denied')
		expect(toolStatus('output-available')).toBe('done')
		expect(toolStatus('output-error')).toBe('error')
		expect(toolStatus('output-denied')).toBe('denied')
	})
})

describe('formatToolValue', () => {
	it('keeps text, prints data as JSON and survives circular values', () => {
		const circular: Record<string, unknown> = {}
		circular.self = circular
		expect(formatToolValue('plain')).toBe('plain')
		expect(formatToolValue({ path: 'a' })).toBe('{\n  "path": "a"\n}')
		expect(formatToolValue(undefined)).toBe('undefined')
		expect(formatToolValue(circular)).toBe('Unable to display value')
	})
})

describe('tests', () => {
	it('counts tests and maps their status', () => {
		const tests = [
			{ name: 'a', status: 'passed' },
			{ name: 'b', status: 'failed' },
			{ name: 'c', status: 'skipped' },
		] as const
		expect(countTests(tests)).toEqual({ passed: 1, failed: 1, skipped: 1, total: 3 })
		expect(tests.map(testStatus)).toEqual(['done', 'error', 'skipped'])
	})
})

describe('links', () => {
	it('allows http links only and names a source by its host', () => {
		expect(safeUrl('https://example.org/a')).toBe('https://example.org/a')
		expect(safeUrl('javascript:alert(1)')).toBeUndefined()
		expect(sourceName('https://example.org/a')).toBe('example.org')
		expect(sourceName('not a url')).toBe('not a url')
	})

	it('keeps the first of each safe source', () => {
		const first = { url: 'https://example.org/a', title: 'Example' }
		expect(uniqueSources([{ url: 'javascript:alert(1)' }, first, { url: first.url }])).toEqual([first])
	})
})

describe('parseStack', () => {
	it('reads the message and splits app frames from framework frames', () => {
		const stack = parseStack('Oops\napp.ts:3\nnode_modules/pkg:1')
		expect(stack.message).toBe('Oops')
		expect(stack.details).toBe('Oops')
		expect(stack.appFrames).toEqual([{ text: 'app.ts:3' }])
		expect(stack.frameworkFrames).toEqual([{ text: 'node_modules/pkg:1' }])
	})

	it('keeps the full error as details when frames are given', () => {
		const frames = [{ text: 'a.ts:1', external: true }]
		const stack = parseStack('TypeError: x\nfull details', frames)
		expect(stack.details).toBe('TypeError: x\nfull details')
		expect(stack.frameworkFrames).toEqual(frames)
	})
})

describe('formatBytes', () => {
	it('uses the largest fitting unit', () => {
		expect([512, 2048, 1_572_864].map(formatBytes)).toEqual(['512 B', '2 KB', '1.5 MB'])
	})
})

describe('usagePercent', () => {
	it('stays between 0 and 100, and counts a zero limit as no usage', () => {
		expect([usagePercent(21, 100), usagePercent(120, 100), usagePercent(-5, 100), usagePercent(5, 0)]).toEqual([
			21, 100, 0, 0,
		])
	})
})

describe('fileName', () => {
	it('prefers the given name over the end of the path', () => {
		expect(fileName({ path: 'src/index.ts' })).toBe('index.ts')
		expect(fileName({ path: 'src/index.ts', name: 'Entry' })).toBe('Entry')
	})
})
