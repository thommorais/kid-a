import { Checkbox } from '@journ/bloom/checkbox'
import { useState } from 'react'
import { Column } from './frame'

export const Default = () => {
	const [checked, setChecked] = useState(true)
	return (
		<Column>
			<label className='flex items-center gap-3 text-sm'>
				<Checkbox.Root checked={checked} onCheckedChange={value => setChecked(value === true)}>
					<Checkbox.Indicator />
				</Checkbox.Root>
				P&amp;L statement
			</label>
		</Column>
	)
}

export const States = () => (
	<Column>
		<label className='flex items-center gap-3 text-sm'>
			<Checkbox.Root defaultChecked>
				<Checkbox.Indicator />
			</Checkbox.Root>
			Checked
		</label>
		<label className='flex items-center gap-3 text-sm'>
			<Checkbox.Root>
				<Checkbox.Indicator />
			</Checkbox.Root>
			Unchecked
		</label>
		<label className='flex items-center gap-3 text-sm'>
			<Checkbox.Root checked='indeterminate'>
				<Checkbox.Indicator />
			</Checkbox.Root>
			Indeterminate
		</label>
		<label className='flex items-center gap-3 text-sm opacity-60'>
			<Checkbox.Root disabled>
				<Checkbox.Indicator />
			</Checkbox.Root>
			Disabled
		</label>
	</Column>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Bloom / components / Checkbox' }
