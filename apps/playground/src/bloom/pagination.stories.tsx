import { Pagination } from '@journ/bloom/pagination'
import { Column } from './frame'

export const Default = () => (
	<Column>
		<Pagination.Root>
			<Pagination.Previous href='#' aria-disabled />
			<Pagination.List>
				<Pagination.Page href='#' aria-current='page'>
					1
				</Pagination.Page>
				<Pagination.Page href='#'>2</Pagination.Page>
				<Pagination.Page href='#'>3</Pagination.Page>
				<Pagination.Gap />
				<Pagination.Page href='#'>9</Pagination.Page>
			</Pagination.List>
			<Pagination.Next href='#' />
		</Pagination.Root>
	</Column>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Bloom / components / Pagination' }
