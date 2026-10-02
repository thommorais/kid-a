import { Calendar } from '@journ/lotus/calendar'
import { Card } from '@journ/lotus/card'
import { MonthCalendar } from './demos/month-calendar'
import { Column } from './frame'

type Args = { locale: 'en' | 'pt'; weekStartsOn: 0 | 1 }

export const Default = ({ locale, weekStartsOn }: Args) => (
	<Column>
		<Card.Root tone='yellow'>
			<Calendar.Root weekStartsOn={weekStartsOn} locale={locale} defaultMonth={new Date(2026, 9, 1)}>
				<MonthCalendar />
			</Calendar.Root>
		</Card.Root>
	</Column>
)
Default.args = { locale: 'en', weekStartsOn: 1 } satisfies Args
Default.argTypes = {
	locale: { options: ['en', 'pt'], control: { type: 'select' } },
	weekStartsOn: { options: [0, 1], control: { type: 'radio' } },
}

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Lotus / components / Calendar' }
