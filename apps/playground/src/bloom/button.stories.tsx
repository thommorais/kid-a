import { Button, type ButtonProps } from '@journ/bloom/button'
import { Check, Plus } from 'lucide-react'
import { Frame } from './frame'

type Args = Pick<ButtonProps, 'tone' | 'pending'> & { label: string; disabled: boolean }

const tones = ['neutral', 'field', 'coral', 'yellow', 'ink', 'ghost', 'outline'] as const

export const Default = ({ label, ...args }: Args) => (
	<Frame>
		<Button {...args}>{label}</Button>
	</Frame>
)
Default.args = { label: 'Save', tone: 'neutral', pending: false, disabled: false } satisfies Args
Default.argTypes = { tone: { options: tones, control: { type: 'select' } } }

export const Tones = () => (
	<Frame>
		{tones.map(tone => (
			<Button key={tone} tone={tone}>
				{tone}
			</Button>
		))}
	</Frame>
)

export const WithIcon = () => (
	<Frame>
		<Button>
			<Plus />
			New entry
		</Button>
	</Frame>
)

export const AsLink = () => (
	<Frame>
		<Button href='?story=bloom--home'>Open home</Button>
	</Frame>
)

export const Large = () => (
	<Frame>
		<Button size='lg' tone='coral'>
			Save moment
			<Check />
		</Button>
		<Button size='lg'>Continue</Button>
		<Button size='lg' tone='outline'>
			Cancel
		</Button>
	</Frame>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Bloom / components / Button' }
