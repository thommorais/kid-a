import { Button } from '@journ/bloom/button'
import { EmptyState } from '@journ/bloom/empty-state'
import { Inbox } from 'lucide-react'
import { Column } from './frame'

export const Default = () => (
	<Column>
		<EmptyState.Root>
			<EmptyState.Icon>
				<Inbox />
			</EmptyState.Icon>
			<EmptyState.Title>No alerts</EmptyState.Title>
			<EmptyState.Description>Nothing needs approval right now.</EmptyState.Description>
			<EmptyState.Actions>
				<Button tone='ink'>Refresh</Button>
			</EmptyState.Actions>
		</EmptyState.Root>
	</Column>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Bloom / components / Empty State' }
