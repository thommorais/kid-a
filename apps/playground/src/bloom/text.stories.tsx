import { Text, type TextProps } from '@journ/bloom/text'
import { Column } from './frame'

type Args = Pick<TextProps, 'size' | 'tone'>

const sizes = ['sm', 'md', 'lg'] as const
const tones = ['default', 'muted'] as const

export const Default = (args: Args) => (
	<Column>
		<Text {...args}>Labor is 28% of revenue, 3 points above target.</Text>
	</Column>
)
Default.args = { size: 'md', tone: 'default' } satisfies Args
Default.argTypes = {
	size: { options: sizes, control: { type: 'radio' } },
	tone: { options: tones, control: { type: 'radio' } },
}

export const Sizes = () => (
	<Column>
		{sizes.map(size =>
			tones.map(tone => (
				<Text key={`${size}-${tone}`} size={size} tone={tone}>
					{size} {tone}: Approve the open alerts and check inventory risk.
				</Text>
			)),
		)}
	</Column>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Bloom / components / Text' }
