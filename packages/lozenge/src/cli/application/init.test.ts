import { describe, expect, it } from 'vitest'
import { workbench } from '../testing/workbench.ts'
import { init } from './init.ts'

const request = { directory: '/app', configPath: '/app/lozenge.config.json', interactive: true }

const app = { '/app/package.json': '{"dependencies":{"react":"^19.0.0"}}', '/app/pnpm-lock.yaml': '' }

describe('init', () => {
	it('writes a starter config, installs what is missing and generates', async () => {
		const bench = workbench({ files: app, script: { selections: [['lucide']] } })

		const result = await init(bench.ports)(request)

		expect(result).toMatchObject({ ok: true })
		expect(JSON.parse(bench.read('/app/lozenge.config.json') ?? '')).toEqual({
			lucide: ['search', 'trash', 'x'],
			sprite: 'public/icons/sprite.svg',
			types: 'src/icons.gen.ts',
		})
		expect(bench.commands()).toEqual(['pnpm add @journ/lozenge', 'pnpm add -D lucide-static'])
		expect(bench.read('/app/public/icons/sprite.svg')).toContain('id="lucide:search"')
		expect(bench.read('/app/src/icons.gen.ts')).toContain(`'lucide:search' | 'lucide:trash' | 'lucide:x'`)
	})

	it('uses the paths the user types', async () => {
		const bench = workbench({
			files: app,
			script: { selections: [['lucide']], texts: ['static/sprite.svg', 'app/icons.gen.ts'] },
		})

		await init(bench.ports)(request)

		expect(bench.read('/app/static/sprite.svg')).toContain('<symbol')
		expect(bench.read('/app/app/icons.gen.ts')).toContain('lucide:search')
	})

	it('installs react too when the project does not declare it', async () => {
		const bench = workbench({
			files: { ...app, '/app/package.json': '{}' },
			script: { selections: [['lucide']] },
		})

		await init(bench.ports)(request)

		expect(bench.commands()[0]).toBe('pnpm add @journ/lozenge react')
	})

	it('installs nothing that the project already declares', async () => {
		const manifest = {
			dependencies: { react: '^19', '@journ/lozenge': '^0.1.0' },
			devDependencies: { 'lucide-static': '^1' },
		}
		const bench = workbench({
			files: { ...app, '/app/package.json': JSON.stringify(manifest) },
			script: { selections: [['lucide']] },
			installed: ['lucide-static'],
		})

		await init(bench.ports)(request)

		expect(bench.commands()).toEqual([])
		expect(bench.read('/app/public/icons/sprite.svg')).toContain('<symbol')
	})

	it('writes the config but neither installs nor generates when the user declines the install', async () => {
		const bench = workbench({ files: app, script: { selections: [['lucide']], confirmations: [false] } })

		const result = await init(bench.ports)(request)

		expect(result).toMatchObject({ ok: true })
		expect(bench.read('/app/lozenge.config.json')).toContain('lucide')
		expect(bench.commands()).toEqual([])
		expect(bench.read('/app/public/icons/sprite.svg')).toBeUndefined()
		expect(bench.messages().join('\n')).toContain('pnpm add -D lucide-static')
	})

	it('keeps an existing config unless the user agrees to replace it', async () => {
		const files = { ...app, '/app/lozenge.config.json': 'mine' }

		const kept = workbench({ files, script: { confirmations: [false] } })
		await init(kept.ports)(request)
		expect(kept.read('/app/lozenge.config.json')).toBe('mine')

		const replaced = workbench({ files, script: { confirmations: [true], selections: [['lucide']] } })
		await init(replaced.ports)(request)
		expect(replaced.read('/app/lozenge.config.json')).toContain('lucide')
	})

	it.each([
		['the library choice', { selections: [undefined] }],
		['the sprite path', { selections: [['lucide']], texts: [undefined] }],
		['the types path', { selections: [['lucide']], texts: ['sprite.svg', undefined] }],
	])('changes nothing when the user cancels at %s', async (_label, script) => {
		const bench = workbench({ files: app, script })

		const result = await init(bench.ports)(request)

		expect(result).toMatchObject({ ok: true })
		expect(bench.read('/app/lozenge.config.json')).toBeUndefined()
		expect(bench.commands()).toEqual([])
	})

	it('fails outside an interactive terminal', async () => {
		const result = await init(workbench({ files: app }).ports)({ ...request, interactive: false })

		expect(!result.ok && result.error).toContain('interactive')
	})

	it('fails where there is no package.json', async () => {
		const result = await init(workbench().ports)(request)

		expect(!result.ok && result.error).toContain('/app/package.json')
	})
})
