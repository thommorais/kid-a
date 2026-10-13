import { Chip } from '@journ/bloom/chip'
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

export const Chips = () => (
	<Column>
		<ToggleGroup.Chips type='single' defaultValue='all' aria-label='Filter'>
			<ToggleGroup.Chip value='all'>All</ToggleGroup.Chip>
			<ToggleGroup.Chip value='vaccine'>
				<Chip.Dot className='bg-bloom-coral' />
				Vaccine
			</ToggleGroup.Chip>
			<ToggleGroup.Chip value='appointment'>
				<Chip.Dot className='bg-bloom-mint' />
				Appointment
			</ToggleGroup.Chip>
			<ToggleGroup.Chip value='exam'>
				<Chip.Dot className='bg-bloom-sky' />
				Exam
			</ToggleGroup.Chip>
		</ToggleGroup.Chips>
	</Column>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Bloom / components / Toggle Group' }
