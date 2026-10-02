import { QuantityInput } from '@journ/lotus/quantity-input'
import { useState } from 'react'
import { Column } from './frame'

export const Default = ({ min, max }: { min: number; max: number }) => {
	const [seats, setSeats] = useState(4)
	return (
		<Column>
			<QuantityInput.Root value={seats} onValueChange={setSeats} min={min} max={max} className='self-start'>
				<QuantityInput.Decrement />
				<QuantityInput.Field aria-label='Seats' className='w-14' />
				<QuantityInput.Increment />
			</QuantityInput.Root>
			<p className='text-sm/5 opacity-70'>
				{seats} seats, between {min} and {max}.
			</p>
		</Column>
	)
}
Default.args = { min: 1, max: 20 }

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Lotus / components / Quantity Input' }
