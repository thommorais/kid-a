import { TimeRange } from '@journ/lotus/time-range'
import { Column } from './frame'

export const Default = () => (
	<Column>
		<TimeRange.Root defaultValue={{ start: '09:00', stop: '17:30' }}>
			<div className='flex items-center gap-2'>
				<TimeRange.Start aria-label='Start' />
				<TimeRange.Stop aria-label='Stop' />
			</div>
			<p className='text-sm/5'>
				Worked <TimeRange.Duration aria-label='Duration' className='font-medium opacity-100' />
			</p>
		</TimeRange.Root>
	</Column>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Lotus / components / Time Range' }
