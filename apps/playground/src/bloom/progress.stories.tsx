import { Progress } from '@journ/bloom/progress'
import { Column } from './frame'

export const Default = ({ value }: { value: number }) => (
	<Column>
		<Progress.Root value={value} aria-label='Progress'>
			<Progress.Indicator />
		</Progress.Root>
	</Column>
)
Default.args = { value: 72 }
Default.argTypes = { value: { control: { type: 'range', min: 0, max: 100, step: 1 } } }

export const Tones = () => (
	<Column>
		<Progress.Root value={72} aria-label='Coral'>
			<Progress.Indicator />
		</Progress.Root>
		<Progress.Root value={45} aria-label='Yellow'>
			<Progress.Indicator tone='yellow' />
		</Progress.Root>
		<Progress.Root value={90} aria-label='Mint'>
			<Progress.Indicator tone='mint' />
		</Progress.Root>
		<Progress.Root value={20} aria-label='Sky'>
			<Progress.Indicator tone='sky' />
		</Progress.Root>
	</Column>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Bloom / components / Progress' }
