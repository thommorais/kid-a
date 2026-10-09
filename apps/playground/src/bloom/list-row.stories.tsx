import { IconButton } from '@journ/bloom/icon-button'
import { ListRow, type ListRowProps } from '@journ/bloom/list-row'
import { ChevronRight, Music, Paperclip, Users, X } from 'lucide-react'
import { Column } from './frame'

type Args = Pick<ListRowProps, 'tone'>

const tones = ['surface', 'soft', 'outline'] as const

export const Default = ({ tone }: Args) => (
	<Column>
		<ListRow.Button tone={tone}>
			<ListRow.Leading>
				<Users />
			</ListRow.Leading>
			<ListRow.Content>
				<ListRow.Title>3 people with access</ListRow.Title>
				<ListRow.Subtitle>Family members</ListRow.Subtitle>
			</ListRow.Content>
			<ListRow.Trailing>
				<ChevronRight />
			</ListRow.Trailing>
		</ListRow.Button>
	</Column>
)
Default.args = { tone: 'surface' } satisfies Args
Default.argTypes = { tone: { options: tones, control: { type: 'select' } } }

export const Tones = () => (
	<Column>
		{tones.map(tone => (
			<ListRow.Button key={tone} tone={tone}>
				<ListRow.Content>
					<ListRow.Title>{tone}</ListRow.Title>
				</ListRow.Content>
				<ListRow.Trailing>
					<ChevronRight />
				</ListRow.Trailing>
			</ListRow.Button>
		))}
	</Column>
)

export const Slots = () => (
	<Column>
		<ListRow.Link tone='outline' href='#'>
			<ListRow.Leading>
				<Paperclip />
			</ListRow.Leading>
			<ListRow.Content>
				<ListRow.Subtitle>Attach document</ListRow.Subtitle>
			</ListRow.Content>
			<ListRow.Trailing>
				<ChevronRight />
			</ListRow.Trailing>
		</ListRow.Link>
		<ListRow.Button tone='soft'>
			<ListRow.Content>
				<ListRow.Subtitle>Source · vaccination record</ListRow.Subtitle>
				<ListRow.Title>Hepatitis A, first dose, 19/07/2025</ListRow.Title>
			</ListRow.Content>
			<ListRow.Trailing>
				<ChevronRight />
			</ListRow.Trailing>
		</ListRow.Button>
		<ListRow.Button>
			<ListRow.Content>
				<ListRow.Title>Language</ListRow.Title>
			</ListRow.Content>
			<ListRow.Trailing>
				Português
				<ChevronRight />
			</ListRow.Trailing>
		</ListRow.Button>
		<ListRow.Root>
			<ListRow.Leading>
				<Music />
			</ListRow.Leading>
			<ListRow.Content>
				<ListRow.Title>recording_feb.m4a</ListRow.Title>
				<ListRow.Subtitle>1:42 · 2,8 MB</ListRow.Subtitle>
			</ListRow.Content>
			<ListRow.Trailing>
				<IconButton aria-label='Remove'>
					<X />
				</IconButton>
			</ListRow.Trailing>
		</ListRow.Root>
		<ListRow.Button disabled>
			<ListRow.Content>
				<ListRow.Title>Disabled</ListRow.Title>
			</ListRow.Content>
		</ListRow.Button>
	</Column>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Bloom / components / List Row' }
