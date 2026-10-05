import { IconButton, type IconButtonProps } from '@journ/bloom/icon-button'
import { Ellipsis } from 'lucide-react'
import { Frame } from './frame'

type Args = Pick<IconButtonProps, 'tone' | 'size' | 'disabled'>

const tones = ['neutral', 'ink', 'coral', 'ghost', 'outline'] as const
const sizes = ['sm', 'md'] as const

export const Default = (args: Args) => (
	<Frame>
		<IconButton {...args} aria-label='More'>
			<Ellipsis />
		</IconButton>
	</Frame>
)
Default.args = { tone: 'neutral', size: 'md', disabled: false } satisfies Args
Default.argTypes = {
	tone: { options: tones, control: { type: 'select' } },
	size: { options: sizes, control: { type: 'radio' } },
}

export const Tones = () => (
	<Frame>
		{sizes.map(size =>
			tones.map(tone => (
				<IconButton key={`${size}-${tone}`} tone={tone} size={size} aria-label={`More, ${tone} ${size}`}>
					<Ellipsis />
				</IconButton>
			)),
		)}
	</Frame>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Bloom / components / Icon Button' }
