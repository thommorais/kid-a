import nx, { type ChangelogChange } from 'nx/release/changelog-renderer'

// The `v` flag matches whole emoji sequences. A literal would need an es2024 target.
const emoji = new RegExp('\\p{RGI_Emoji} *', 'gv')

const withoutEmojis = (text: string): string => text.replace(emoji, '')

/** The Nx renderer writes some headings with emojis that its options cannot change. */
class ChangelogRenderer extends nx.default {
	protected override filterChanges(changes: ChangelogChange[], project: string | null): ChangelogChange[] {
		if (!project?.startsWith('@journ/')) return super.filterChanges(changes, project)

		const root = `packages/${project.slice('@journ/'.length)}/`
		return changes.flatMap(change => {
			// Nx appends git --name-status to %b, including the closing format quote.
			const body = change.body ?? ''
			const start = body.search(/"\n\n(?=[ACDMRTUXB]\d*\t)/)
			if (start < 0) return super.filterChanges([change], project)

			// Nx matches directory prefixes and marks commits touching root files as '*'.
			// Check both paths of renames, including files absent from the current tree.
			const paths = body.slice(start).split(/[\t\n]/)
			if (!paths.some(path => path.startsWith(root))) return []
			return [{ ...change, body: body.slice(0, start).trimEnd() }]
		})
	}

	override async render(): Promise<string> {
		return withoutEmojis(await super.render())
	}
}

export default ChangelogRenderer
export { withoutEmojis }
