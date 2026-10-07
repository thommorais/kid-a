import { describe, expect, it } from 'vitest'
import { workbench } from '../testing/workbench.ts'
import { runCli } from './cli.ts'

const config = '{"lucide":["search"],"sprite":"public/sprite.svg","types":"src/icons.gen.ts"}'

const app = {
	'/app/package.json': '{"dependencies":{"react":"^19.0.0","@journ/lozenge":"^0.1.0"}}',
	'/app/package-lock.json': '',
}

const generate = { command: 'generate', configPath: '/app/lozenge.config.json', interactive: true } as const

describe('runCli', () => {
	it('generates from the config and reports what it wrote', async () => {
		const bench = workbench({ files: { ...app, '/app/lozenge.config.json': config }, installed: ['lucide-static'] })

		expect(await runCli(bench.ports)(generate)).toEqual({
			ok: true,
			value: 'lozenge: 1 icons, wrote public/sprite.svg, src/icons.gen.ts',
		})
	})

	it('reports an up to date run', async () => {
		const bench = workbench({ files: { ...app, '/app/lozenge.config.json': config }, installed: ['lucide-static'] })
		await runCli(bench.ports)(generate)

		expect(await runCli(bench.ports)(generate)).toEqual({ ok: true, value: 'lozenge: 1 icons, up to date' })
	})

	it('offers to install a listed library that is missing, then generates', async () => {
		const bench = workbench({ files: { ...app, '/app/lozenge.config.json': config } })

		const result = await runCli(bench.ports)(generate)

		expect(bench.commands()).toEqual(['npm install --save-dev lucide-static'])
		expect(result).toMatchObject({ ok: true })
	})

	it('fails on a missing library when the user declines the install', async () => {
		const bench = workbench({
			files: { ...app, '/app/lozenge.config.json': config },
			script: { confirmations: [false] },
		})

		const result = await runCli(bench.ports)(generate)

		expect(bench.commands()).toEqual([])
		expect(!result.ok && result.error).toContain('lucide-static')
	})

	it('never installs outside an interactive terminal', async () => {
		const bench = workbench({ files: { ...app, '/app/lozenge.config.json': config } })

		const result = await runCli(bench.ports)({ ...generate, interactive: false })

		expect(bench.commands()).toEqual([])
		expect(bench.messages()).toEqual([])
		expect(!result.ok && result.error).toContain('lucide-static')
	})

	it('offers the wizard when there is no config', async () => {
		const bench = workbench({ files: app, script: { confirmations: [true], selections: [['lucide']] } })

		const result = await runCli(bench.ports)(generate)

		expect(result).toMatchObject({ ok: true })
		expect(bench.read('/app/lozenge.config.json')).toContain('lucide')
	})

	it('fails on a missing config when the user declines the wizard or the terminal is not interactive', async () => {
		const declined = await runCli(workbench({ files: app, script: { confirmations: [false] } }).ports)(generate)
		const scripted = await runCli(workbench({ files: app }).ports)({ ...generate, interactive: false })

		expect(!declined.ok && declined.error).toContain('lozenge init')
		expect(!scripted.ok && scripted.error).toContain('lozenge init')
	})

	it('runs the wizard on init', async () => {
		const bench = workbench({ files: app, script: { selections: [['lucide']] } })

		await runCli(bench.ports)({ ...generate, command: 'init' })

		expect(bench.read('/app/lozenge.config.json')).toContain('lucide')
	})
})
