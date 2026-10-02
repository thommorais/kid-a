import { DateInput } from '@journ/lotus/date-input'
import { Field } from '@journ/lotus/field'
import { useState } from 'react'
import { Column } from './frame'

type Args = { locale: 'en' | 'pt' }

export const Default = ({ locale }: Args) => {
	const [date, setDate] = useState<Date | null>(null)
	return (
		<Column>
			<DateInput.Root locale={locale} onValueChange={setDate}>
				<Field.Root>
					<Field.Label>First run</Field.Label>
					<Field.Control>
						<DateInput.Field />
					</Field.Control>
					<Field.Description>
						{date
							? `Parsed: ${new Intl.DateTimeFormat(locale, { dateStyle: 'full' }).format(date)}`
							: 'Type a date and press Enter.'}
					</Field.Description>
				</Field.Root>
			</DateInput.Root>
		</Column>
	)
}
Default.args = { locale: 'en' } satisfies Args
Default.argTypes = { locale: { options: ['en', 'pt'], control: { type: 'select' } } }

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Lotus / components / Date Input' }
