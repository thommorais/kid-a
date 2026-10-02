import { Icon, type IconProps } from '@journ/lotus/icon'
import { Star } from 'lucide-react'
import { Frame } from './frame'

type Args = Pick<IconProps, 'size'>

const sizes = ['sm', 'md', 'lg', 'xl'] as const

export const Default = ({ size }: Args) => (
	<Frame>
		<Icon size={size} aria-label='Starred'>
			<Star />
		</Icon>
	</Frame>
)
Default.args = { size: 'md' } satisfies Args
Default.argTypes = { size: { options: sizes, control: { type: 'radio' } } }

export const Sizes = () => (
	<Frame>
		{sizes.map(size => (
			<Icon key={size} size={size}>
				<Star />
			</Icon>
		))}
	</Frame>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Lotus / components / Icon' }
