import nx from 'nx/release/changelog-renderer'

// The `v` flag matches whole emoji sequences. A literal would need an es2024 target.
const emoji = new RegExp('\\p{RGI_Emoji} *', 'gv')

const withoutEmojis = (text: string): string => text.replace(emoji, '')

/** The Nx renderer writes some headings with emojis that its options cannot change. */
class ChangelogRenderer extends nx.default {
	override async render(): Promise<string> {
		return withoutEmojis(await super.render())
	}
}

export default ChangelogRenderer
export { withoutEmojis }
