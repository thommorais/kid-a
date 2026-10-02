import { Card } from '@journ/lotus/card'
import { Collapsible } from '@journ/lotus/collapsible'
import { ChevronDown } from 'lucide-react'
import { Column } from './frame'

export const Default = ({ defaultOpen }: { defaultOpen: boolean }) => (
	<Column>
		<Collapsible.Root defaultOpen={defaultOpen}>
			<Collapsible.Trigger className='flex w-full items-center justify-between gap-3 text-sm font-medium'>
				Show filters
				<ChevronDown className='size-4' />
			</Collapsible.Trigger>
			<Collapsible.Content>
				<Card.Description>Venue, period and currency filters live here.</Card.Description>
			</Collapsible.Content>
		</Collapsible.Root>
	</Column>
)
Default.args = { defaultOpen: false }

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Lotus / components / Collapsible' }
