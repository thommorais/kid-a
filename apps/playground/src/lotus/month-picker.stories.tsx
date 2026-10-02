import { MonthPicker } from '@journ/lotus/month-picker'
import { useState } from 'react'
import { Column } from './frame'

type Args = { locale: 'en' | 'pt' }

export const Default = ({ locale }: Args) => {
	const [month, setMonth] = useState<Date | null>(null)
	return (
		<Column>
			<MonthPicker.Root locale={locale} defaultMonth={new Date(2026, 9, 1)} onValueChange={setMonth}>
				<MonthPicker.Frame>
					<MonthPicker.Header>
						<MonthPicker.Heading />
						<MonthPicker.Previous />
						<MonthPicker.Next />
					</MonthPicker.Header>
					<MonthPicker.Months />
					<MonthPicker.Years />
				</MonthPicker.Frame>
			</MonthPicker.Root>
			<p className='text-sm/5 opacity-70'>
				{month
					? `Picked ${new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(month)}`
					: 'Pick a month.'}
			</p>
		</Column>
	)
}
Default.args = { locale: 'en' } satisfies Args
Default.argTypes = { locale: { options: ['en', 'pt'], control: { type: 'select' } } }

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Lotus / components / Month Picker' }
