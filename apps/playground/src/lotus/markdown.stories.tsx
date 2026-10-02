import { Markdown } from '@journ/lotus/markdown'
import { Column } from './frame'

const source = `# Prime cost

Labor is **28%** of revenue, 3 points above target.

## Next steps

- Approve the open alerts
- Check inventory risk

1. First
2. Second

> Shift ends in 2:59:12 hours.

Read the [component guide](?story=lotus--components) or run \`pnpm playground\`.

\`\`\`ts
const labor = revenue * 0.28
\`\`\`

---

### Small heading`

export const Default = ({ children }: { children: string }) => (
	<Column>
		<Markdown>{children}</Markdown>
	</Column>
)
Default.args = { children: source }
Default.argTypes = { children: { control: { type: 'text' } } }

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Lotus / components / Markdown' }
