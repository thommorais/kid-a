import { Button } from '@journ/lotus/button'
import { Card } from '@journ/lotus/card'
import { Sheet } from '@journ/lotus/sheet'
import { Column } from './frame'

const sides = ['right', 'left', 'top', 'bottom'] as const

export const Default = ({ side, defaultOpen }: { side: (typeof sides)[number]; defaultOpen: boolean }) => (
	<Column>
		<Sheet.Root defaultOpen={defaultOpen}>
			<Sheet.Trigger asChild>
				<Button tone='outline' className='self-start capitalize'>
					{side}
				</Button>
			</Sheet.Trigger>
			<Sheet.Content side={side}>
				<Sheet.Title>Filters</Sheet.Title>
				<Sheet.Description>Slides in from the {side} edge.</Sheet.Description>
				<Sheet.Body>
					<Card.Description>Venue, period and currency filters live here.</Card.Description>
				</Sheet.Body>
				<Sheet.Actions>
					<Sheet.Close asChild>
						<Button>Done</Button>
					</Sheet.Close>
				</Sheet.Actions>
			</Sheet.Content>
		</Sheet.Root>
	</Column>
)
Default.args = { side: 'right', defaultOpen: false }
Default.argTypes = { side: { options: sides, control: { type: 'radio' } } }

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Lotus / components / Sheet' }
