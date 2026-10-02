import { Slider } from '@journ/lotus/slider'
import { Column } from './frame'

export const Default = ({ min, max, step }: { min: number; max: number; step: number }) => (
	<Column>
		<Slider.Root defaultValue={[40]} min={min} max={max} step={step}>
			<Slider.Track>
				<Slider.Range />
			</Slider.Track>
			<Slider.Thumb aria-label='Budget' />
		</Slider.Root>
	</Column>
)
Default.args = { min: 0, max: 100, step: 1 }

export const Range = () => (
	<Column>
		<Slider.Root defaultValue={[20, 75]}>
			<Slider.Track>
				<Slider.Range />
			</Slider.Track>
			<Slider.Thumb aria-label='Minimum price' />
			<Slider.Thumb aria-label='Maximum price' />
		</Slider.Root>
	</Column>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Lotus / components / Slider' }
