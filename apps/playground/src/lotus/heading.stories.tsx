import { Heading, type HeadingProps } from '@journ/lotus/heading'
import { Column } from './frame'

type Args = Pick<HeadingProps, 'size' | 'level'>

const sizes = ['sm', 'md', 'lg', 'xl'] as const

export const Default = (args: Args) => (
	<Column>
		<Heading {...args}>Prime cost</Heading>
	</Column>
)
Default.args = { size: 'lg', level: 1 } satisfies Args
Default.argTypes = {
	size: { options: sizes, control: { type: 'radio' } },
	level: { options: [1, 2, 3, 4, 5, 6], control: { type: 'select' } },
}

export const Sizes = () => (
	<Column>
		{sizes.map(size => (
			<Heading key={size} size={size} level={2}>
				{size} Prime cost
			</Heading>
		))}
	</Column>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Lotus / components / Heading' }
