import { MonthStepper } from '@journ/bloom/month-stepper'
import { Column } from './frame'

type Args = { locale: 'en' | 'pt' }

export const Default = ({ locale }: Args) => (
	<Column>
		<MonthStepper.Root defaultValue={new Date(2026, 9, 1)} locale={locale} className='self-start'>
			<MonthStepper.Previous />
			<MonthStepper.Label />
			<MonthStepper.Next />
		</MonthStepper.Root>
	</Column>
)
Default.args = { locale: 'en' } satisfies Args
Default.argTypes = { locale: { options: ['en', 'pt'], control: { type: 'select' } } }

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Bloom / components / Month Stepper' }
