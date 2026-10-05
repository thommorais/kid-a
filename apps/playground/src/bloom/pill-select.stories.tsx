import { PillSelect } from '@journ/bloom/pill-select'
import { Column } from './frame'

export const Default = ({ disabled }: { disabled: boolean }) => (
	<Column>
		<PillSelect aria-label='Period' disabled={disabled}>
			<option>this week</option>
			<option>last week</option>
			<option>this month</option>
		</PillSelect>
	</Column>
)
Default.args = { disabled: false }

export const FullWidth = () => (
	<Column>
		<PillSelect aria-label='Location' className='w-full'>
			<option>The Daily Grind, NY</option>
			<option>Long Island City</option>
		</PillSelect>
	</Column>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Bloom / components / Pill Select' }
