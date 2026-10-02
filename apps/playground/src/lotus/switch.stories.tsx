import { Switch } from '@journ/lotus/switch'
import { Column } from './frame'

export const Default = ({ disabled }: { disabled: boolean }) => (
	<Column>
		<label className='flex items-center justify-between gap-3 text-sm'>
			Labor cost alerts
			<Switch.Root defaultChecked disabled={disabled}>
				<Switch.Thumb />
			</Switch.Root>
		</label>
	</Column>
)
Default.args = { disabled: false }

export const States = () => (
	<Column>
		<label className='flex items-center justify-between gap-3 text-sm'>
			On
			<Switch.Root defaultChecked>
				<Switch.Thumb />
			</Switch.Root>
		</label>
		<label className='flex items-center justify-between gap-3 text-sm'>
			Off
			<Switch.Root>
				<Switch.Thumb />
			</Switch.Root>
		</label>
		<label className='flex items-center justify-between gap-3 text-sm opacity-60'>
			Disabled
			<Switch.Root disabled>
				<Switch.Thumb />
			</Switch.Root>
		</label>
	</Column>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Lotus / components / Switch' }
