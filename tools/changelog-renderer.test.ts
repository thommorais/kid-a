import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import type { ChangelogChange } from 'nx/release/changelog-renderer'
import ChangelogRenderer, { withoutEmojis } from './changelog-renderer.ts'

const change = (type: string, description: string, isBreaking = false) => ({
	type,
	scope: '',
	description,
	affectedProjects: ['@journ/nude'],
	isBreaking,
	body: isBreaking ? 'BREAKING CHANGE: Rename the prop.' : '',
	authors: [{ name: 'Ada', email: 'ada@example.org' }],
})
const title = (text: string) => ({ semverBump: 'none', changelog: { title: text, hidden: false } })

describe('withoutEmojis', () => {
	it('removes emojis with their space and keeps the text around them', () => {
		assert.equal(withoutEmojis('### 🚀 Features'), '### Features')
		assert.equal(withoutEmojis('- ⚠️  **nude:** drop it'), '- **nude:** drop it')
		assert.equal(withoutEmojis('by 👩‍💻 and ❤️ Ada'), 'by and Ada')
	})

	it('keeps digits, symbols and line breaks', () => {
		const text = '## 1.2.0 (2026-12-22)\n\n- 3 of 5 © → ✓ #49 *all*\n'
		assert.equal(withoutEmojis(text), text)
		assert.equal(withoutEmojis('one 🚀\ntwo'), 'one \ntwo')
	})
})

describe('ChangelogRenderer', () => {
	const render = (changes: ChangelogChange[]) =>
		new ChangelogRenderer({
			changes,
			changelogEntryVersion: '1.1.0',
			project: '@journ/nude',
			entryWhenNoChanges: false,
			isVersionPlans: false,
			changelogRenderOptions: { authors: true, commitReferences: false, versionTitleDate: false },
			dependencyBumps: [{ dependencyName: '@journ/lift', newVersion: '1.0.1' }],
			conventionalCommitsConfig: { types: { feat: title('🚀 Features'), fix: title('🩹 Fixes') } },
			remoteReleaseClient: { getRemoteRepoData: () => null },
		} as unknown as ConstructorParameters<typeof ChangelogRenderer>[0]).render()

	it('renders every section without emojis', async () => {
		assert.equal(
			await render([change('feat', '✨ Add a part'), change('fix', 'Rename a prop', true)]),
			[
				'## 1.1.0',
				'### Features',
				'- Add a part',
				'### Fixes',
				'- Rename a prop',
				'### Breaking Changes',
				'- Rename a prop\n  Rename the prop.',
				'### Updated Dependencies',
				'- Updated @journ/lift to 1.0.1',
				'### Thank You',
				'- Ada',
			].join('\n\n'),
		)
	})

	it('keeps the breaking explanation without the repository file list', async () => {
		const notes = await render([
			{
				...change('fix', 'Rename a prop', true),
				affectedProjects: '*',
				body: 'BREAKING CHANGE: Use "open" instead.\nUpdate handlers."\n\nM\tREADME.md\nM\tpackages/nude/src/index.ts',
			},
		])
		assert.match(notes, /Use "open" instead\.\n\s*Update handlers\./)
		assert.doesNotMatch(notes, /handlers\."|README|packages\//)
	})

	it('excludes sibling packages even when a lockfile marks the commit as global', async () => {
		const notes = await render([
			{
				...change('feat', 'Solid only'),
				affectedProjects: '*',
				body: '"\n\nM\tpackages/nude-solid/index.ts\nM\tpnpm-lock.yaml',
			},
		])
		assert.doesNotMatch(notes, /Solid only|Features|Ada/)
		assert.match(notes, /Updated @journ\/lift/)
	})

	it('includes a file moved out of the package even when Nx no longer maps it', async () => {
		const notes = await render([
			{
				...change('fix', 'Move helper'),
				affectedProjects: ['@journ/lift'],
				body: '"\n\nR100\tpackages/nude/helper.ts\tpackages/lift/helper.ts',
			},
		])
		assert.match(notes, /Move helper/)
	})
})
