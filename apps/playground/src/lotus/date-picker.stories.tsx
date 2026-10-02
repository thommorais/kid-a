import { DatePicker } from '@journ/lotus/date-picker'
import { CalendarDays } from 'lucide-react'
import { MonthCalendar } from './demos/month-calendar'
import { Column } from './frame'

type Args = { locale: 'en' | 'pt' }

export const Default = ({ locale }: Args) => (
	<Column>
		<DatePicker.Root locale={locale}>
			<DatePicker.Trigger className='w-full'>
				<CalendarDays />
				<DatePicker.Value placeholder='First run' />
			</DatePicker.Trigger>
			<DatePicker.Content>
				<DatePicker.Title>First run</DatePicker.Title>
				<DatePicker.Calendar weekStartsOn={1} defaultMonth={new Date(2026, 9, 1)}>
					<MonthCalendar />
				</DatePicker.Calendar>
			</DatePicker.Content>
		</DatePicker.Root>
	</Column>
)
Default.args = { locale: 'en' } satisfies Args
Default.argTypes = { locale: { options: ['en', 'pt'], control: { type: 'select' } } }

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Lotus / components / Date Picker' }
