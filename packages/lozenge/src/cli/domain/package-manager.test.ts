import { describe, expect, it } from 'vitest'
import { fromLockfiles, fromUserAgent, installCommand } from './package-manager.ts'

describe('fromLockfiles', () => {
	it.each([
		['bun.lock', 'bun'],
		['bun.lockb', 'bun'],
		['deno.lock', 'deno'],
		['package-lock.json', 'npm'],
		['pnpm-lock.yaml', 'pnpm'],
		['yarn.lock', 'yarn'],
	])('reads %s as %s', (lockfile, manager) => {
		expect(fromLockfiles(['package.json', lockfile, 'README.md'])).toBe(manager)
	})

	it('answers undefined when no lockfile is present', () => {
		expect(fromLockfiles(['package.json'])).toBeUndefined()
	})
})

describe('fromUserAgent', () => {
	it.each([
		['pnpm/11.5.3 npm/? node/v24.11.0 darwin arm64', 'pnpm'],
		['bun/1.3.14 npm/? node/v24.3.0 darwin arm64', 'bun'],
		['yarn/4.9.1 npm/? node/v24.11.0 darwin arm64', 'yarn'],
		['npm/11.6.0 node/v24.11.0 darwin arm64 workspaces/false', 'npm'],
		['deno/2.9.6 npm/? deno/2.9.6 darwin aarch64', 'deno'],
	])('reads %s', (userAgent, manager) => {
		expect(fromUserAgent(userAgent)).toBe(manager)
	})

	it('answers undefined for a missing or unknown agent', () => {
		expect(fromUserAgent(undefined)).toBeUndefined()
		expect(fromUserAgent('curl/8.0')).toBeUndefined()
	})
})

describe('installCommand', () => {
	const packages = ['lucide-static', '@phosphor-icons/core']

	it.each([
		['bun', false, ['add', ...packages]],
		['bun', true, ['add', '-d', ...packages]],
		['npm', false, ['install', ...packages]],
		['npm', true, ['install', '--save-dev', ...packages]],
		['pnpm', false, ['add', ...packages]],
		['pnpm', true, ['add', '-D', ...packages]],
		['yarn', false, ['add', ...packages]],
		['yarn', true, ['add', '-D', ...packages]],
		['deno', false, ['add', 'npm:lucide-static', 'npm:@phosphor-icons/core']],
		['deno', true, ['add', '--dev', 'npm:lucide-static', 'npm:@phosphor-icons/core']],
	] as const)('builds the %s command (dev: %s)', (manager, dev, args) => {
		expect(installCommand(manager, packages, { dev, workspaceRoot: false })).toEqual({ command: manager, args })
	})

	it('targets the workspace root for pnpm when the project is one', () => {
		expect(installCommand('pnpm', ['react'], { dev: false, workspaceRoot: true }).args).toEqual(['add', '-w', 'react'])
	})
})
