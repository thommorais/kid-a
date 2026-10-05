import { Skeleton } from '@journ/bloom/skeleton'
import { Column } from './frame'

export const Default = () => (
	<Column>
		<Skeleton className='h-6 w-1/2' />
		<Skeleton />
		<Skeleton className='w-3/4' />
		<Skeleton className='size-12 rounded-full' />
	</Column>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Bloom / components / Skeleton' }
