import { Button } from '@journ/bloom/button'
import { Card, type CardProps } from '@journ/bloom/card'
import { Store } from 'lucide-react'
import { Column } from './frame'

type Args = Pick<CardProps, 'tone'>

const tones = ['surface', 'coral', 'yellow', 'indigo', 'mint', 'sky'] as const

export const Default = ({ tone }: Args) => (
	<Column>
		<Card.Root tone={tone}>
			<Card.Header>
				<Card.Title>Prime cost</Card.Title>
				<Card.Icon>
					<Store />
				</Card.Icon>
			</Card.Header>
			<Card.Description>Labor is 28% of revenue, 3 points above target.</Card.Description>
			<Card.Content>Approve the open alerts.</Card.Content>
			<Card.Footer>
				<Button tone='ink'>Review</Button>
			</Card.Footer>
		</Card.Root>
	</Column>
)
Default.args = { tone: 'surface' } satisfies Args
Default.argTypes = { tone: { options: tones, control: { type: 'select' } } }

export const Tones = () => (
	<Column>
		{tones.map(tone => (
			<Card.Root key={tone} tone={tone}>
				<Card.Title>{tone}</Card.Title>
			</Card.Root>
		))}
	</Column>
)

const iconTones = ['outline', 'coral', 'mint', 'sky', 'yellow', 'indigo'] as const

export const IconTones = () => (
	<Column>
		{iconTones.map(tone => (
			<Card.Root key={tone}>
				<Card.Header>
					<Card.Title>{tone}</Card.Title>
					<Card.Icon tone={tone}>
						<Store />
					</Card.Icon>
				</Card.Header>
			</Card.Root>
		))}
	</Column>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Bloom / components / Card' }
