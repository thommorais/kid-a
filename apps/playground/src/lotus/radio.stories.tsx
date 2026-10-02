import { Radio } from '@journ/lotus/radio'
import { Column } from './frame'

export const Default = () => (
	<Column>
		<Radio.Group defaultValue='week' aria-label='Period'>
			<label className='flex items-center gap-3 text-sm'>
				<Radio.Item value='week' />
				This week
			</label>
			<label className='flex items-center gap-3 text-sm'>
				<Radio.Item value='month' />
				This month
			</label>
			<label className='flex items-center gap-3 text-sm opacity-60'>
				<Radio.Item value='year' disabled />
				This year (disabled)
			</label>
		</Radio.Group>
	</Column>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Lotus / components / Radio' }
