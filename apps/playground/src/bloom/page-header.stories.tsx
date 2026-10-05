import { IconButton } from '@journ/bloom/icon-button'
import { PageHeader } from '@journ/bloom/page-header'
import { ArrowLeft, Ellipsis } from 'lucide-react'
import { Column } from './frame'

export const Default = () => (
	<Column>
		<PageHeader.Root>
			<IconButton tone='ghost' aria-label='Back'>
				<ArrowLeft />
			</IconButton>
			<PageHeader.Title>Reports</PageHeader.Title>
			<PageHeader.Actions>
				<IconButton tone='ghost' aria-label='More'>
					<Ellipsis />
				</IconButton>
			</PageHeader.Actions>
		</PageHeader.Root>
	</Column>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Bloom / components / Page Header' }
