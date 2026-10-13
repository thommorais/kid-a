import { Card } from '@journ/bloom/card'
import { QuantityInput } from '@journ/bloom/quantity-input'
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

export const WithUnit = () => {
	const [doses, setDoses] = useState(5)
	return (
		<Column>
			<QuantityInput.Root value={doses} onValueChange={setDoses} min={0} className='self-start'>
				<QuantityInput.Decrement />
				<QuantityInput.Field aria-label='Dose' className='w-10' />
				<QuantityInput.Unit>ml</QuantityInput.Unit>
				<QuantityInput.Increment />
			</QuantityInput.Root>
		</Column>
	)
}

export const Large = () => {
	const [weight, setWeight] = useState(12.4)
	const [height, setHeight] = useState(88)
	return (
		<Column>
			<Card.Root tone='indigo'>
				<Card.Title>Weight</Card.Title>
				<QuantityInput.Root size='lg' value={weight} onValueChange={setWeight} min={0} step={0.1}>
					<QuantityInput.Decrement size='lg' tone='outline' />
					<QuantityInput.Field aria-label='Weight' />
					<QuantityInput.Unit>kg</QuantityInput.Unit>
					<QuantityInput.Increment size='lg' tone='ink' />
				</QuantityInput.Root>
			</Card.Root>
			<Card.Root tone='sky'>
				<Card.Title>Height</Card.Title>
				<QuantityInput.Root size='lg' value={height} onValueChange={setHeight} min={0}>
					<QuantityInput.Decrement size='lg' tone='outline' />
					<QuantityInput.Field aria-label='Height' />
					<QuantityInput.Increment size='lg' tone='ink' />
				</QuantityInput.Root>
			</Card.Root>
		</Column>
	)
}

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Bloom / components / Quantity Input' }
