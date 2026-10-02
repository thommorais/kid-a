import { Divider } from '@journ/lotus/divider'
import { Column } from './frame'

export const Horizontal = () => (
	<Column>
		<p>Revenue</p>
		<Divider />
		<p>Labor</p>
	</Column>
)

export const Vertical = () => (
	<Column>
		<div className='flex h-6 items-center gap-3'>
			<span>Today</span>
			<Divider orientation='vertical' />
			<span>Week</span>
			<Divider orientation='vertical' />
			<span>Month</span>
		</div>
	</Column>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Lotus / components / Divider' }
