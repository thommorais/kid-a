import { DateRangePicker } from '@journ/bloom/date-range-picker'
import { CalendarRange } from 'lucide-react'
import { MonthCalendar } from './demos/month-calendar'
import { Column } from './frame'

type Args = { locale: 'en' | 'pt' }

export const Default = ({ locale }: Args) => (
	<Column>
		<DateRangePicker.Root locale={locale}>
			<DateRangePicker.Trigger className='w-full'>
				<CalendarRange />
				<DateRangePicker.Value placeholder='Pick a period' />
			</DateRangePicker.Trigger>
			<DateRangePicker.Content>
				<DateRangePicker.Title>Period</DateRangePicker.Title>
				<DateRangePicker.Description>Pick the first and last day.</DateRangePicker.Description>
				<DateRangePicker.Calendar weekStartsOn={1} defaultMonth={new Date(2026, 9, 1)}>
					<MonthCalendar />
				</DateRangePicker.Calendar>
			</DateRangePicker.Content>
		</DateRangePicker.Root>
	</Column>
)
Default.args = { locale: 'en' } satisfies Args
Default.argTypes = { locale: { options: ['en', 'pt'], control: { type: 'select' } } }

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Bloom / components / Date Range Picker' }
