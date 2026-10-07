import { describe, expect, it } from 'vitest'
import { workbench } from '../testing/workbench.ts'
import { detectPackageManager } from './detect-package-manager.ts'

describe('detectPackageManager', () => {
	it('reads the lockfile next to the project', async () => {
		const { ports } = workbench({ files: { '/repo/app/bun.lock': '' }, userAgent: 'npm/11.0.0' })

		expect(await detectPackageManager(ports)('/repo/app')).toEqual({ manager: 'bun', workspaceRoot: false })
	})

	it('walks up to the lockfile of a monorepo', async () => {
		const { ports } = workbench({ files: { '/repo/pnpm-lock.yaml': '', '/repo/apps/web/package.json': '{}' } })

		expect(await detectPackageManager(ports)('/repo/apps/web')).toEqual({ manager: 'pnpm', workspaceRoot: false })
	})

	it('flags a project that is itself the pnpm workspace root', async () => {
		const { ports } = workbench({ files: { '/repo/pnpm-lock.yaml': '', '/repo/pnpm-workspace.yaml': '' } })

		expect(await detectPackageManager(ports)('/repo')).toEqual({ manager: 'pnpm', workspaceRoot: true })
	})

	it('falls back to the agent that launched the CLI, then to npm', async () => {
		expect(await detectPackageManager(workbench({ userAgent: 'yarn/4.9.1 npm/?' }).ports)('/repo')).toMatchObject({
			manager: 'yarn',
		})
		expect(await detectPackageManager(workbench().ports)('/repo')).toMatchObject({ manager: 'npm' })
	})
})
