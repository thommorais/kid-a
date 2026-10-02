import { Chip, type ChipProps } from '@journ/lotus/chip'
import { useState } from 'react'
import { Frame } from './frame'

type Args = Pick<ChipProps, 'tone'> & { label: string }

const tones = ['light', 'ink', 'dim', 'sky'] as const

export const Default = ({ label, tone }: Args) => (
	<Frame>
		<Chip.Root tone={tone}>{label}</Chip.Root>
	</Frame>
)
Default.args = { label: 'Labor 28%', tone: 'light' } satisfies Args
Default.argTypes = { tone: { options: tones, control: { type: 'select' } } }

export const Tones = () => (
	<Frame>
		{tones.map(tone => (
			<Chip.Root key={tone} tone={tone}>
				<Chip.Dot />
				{tone}
			</Chip.Root>
		))}
	</Frame>
)

export const Tags = () => {
	const [tags, setTags] = useState(['Kitchen', 'Bar', 'Floor'])
	return (
		<Frame>
			{tags.map(tag => (
				<Chip.Tag key={tag} removeLabel={`Remove ${tag}`} onRemove={() => setTags(all => all.filter(t => t !== tag))}>
					{tag}
				</Chip.Tag>
			))}
			<Chip.Tag>Not removable</Chip.Tag>
		</Frame>
	)
}

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Lotus / components / Chip' }
