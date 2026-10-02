import { Badge, type BadgeProps } from '@journ/lotus/badge'
import { Frame } from './frame'

type Args = Pick<BadgeProps, 'tone'> & { label: string }

const tones = ['neutral', 'coral', 'yellow', 'indigo', 'mint', 'sky', 'ink'] as const

export const Default = ({ label, tone }: Args) => (
	<Frame>
		<Badge tone={tone}>{label}</Badge>
	</Frame>
)
Default.args = { label: '12', tone: 'neutral' } satisfies Args
Default.argTypes = { tone: { options: tones, control: { type: 'select' } } }

export const Tones = () => (
	<Frame>
		{tones.map(tone => (
			<Badge key={tone} tone={tone}>
				{tone}
			</Badge>
		))}
	</Frame>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Lotus / components / Badge' }
