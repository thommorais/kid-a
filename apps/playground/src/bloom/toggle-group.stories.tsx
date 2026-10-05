import { ToggleGroup } from '@journ/bloom/toggle-group'
import { CalendarDays, List } from 'lucide-react'
import { Column } from './frame'

export const Single = () => (
	<Column>
		<ToggleGroup.Root type='single' defaultValue='list' aria-label='View' className='self-start'>
			<ToggleGroup.Item value='list'>
				<List />
				List
			</ToggleGroup.Item>
			<ToggleGroup.Item value='calendar'>
				<CalendarDays />
				Calendar
			</ToggleGroup.Item>
		</ToggleGroup.Root>
	</Column>
)

export const Multiple = () => (
	<Column>
		<ToggleGroup.Root type='multiple' defaultValue={['mon', 'wed']} aria-label='Days' className='self-start'>
			{['mon', 'tue', 'wed', 'thu', 'fri'].map(day => (
				<ToggleGroup.Item key={day} value={day}>
					{day}
				</ToggleGroup.Item>
			))}
		</ToggleGroup.Root>
	</Column>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Bloom / components / Toggle Group' }
