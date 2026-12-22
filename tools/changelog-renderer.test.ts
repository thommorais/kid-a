import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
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
	it('renders every section without emojis', async () => {
		const renderer = new ChangelogRenderer({
			changes: [change('feat', '✨ Add a part'), change('fix', 'Rename a prop', true)],
			changelogEntryVersion: '1.1.0',
			project: '@journ/nude',
			entryWhenNoChanges: false,
			isVersionPlans: false,
			changelogRenderOptions: { authors: true, commitReferences: false, versionTitleDate: false },
			dependencyBumps: [{ dependencyName: '@journ/lift', newVersion: '1.0.1' }],
			conventionalCommitsConfig: { types: { feat: title('🚀 Features'), fix: title('🩹 Fixes') } },
			remoteReleaseClient: { getRemoteRepoData: () => null },
		} as unknown as ConstructorParameters<typeof ChangelogRenderer>[0])
		assert.equal(
			await renderer.render(),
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
})
