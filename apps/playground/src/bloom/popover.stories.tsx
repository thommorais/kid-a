import { Button } from '@journ/bloom/button'
import { Popover } from '@journ/bloom/popover'
import { Column } from './frame'

export const Default = ({ defaultOpen }: { defaultOpen: boolean }) => (
	<Column>
		<Popover.Root defaultOpen={defaultOpen}>
			<Popover.Trigger asChild>
				<Button tone='outline' className='self-start'>
					Details
				</Button>
			</Popover.Trigger>
			<Popover.Content>
				<p className='font-bloom-display text-2xl/none font-semibold uppercase'>Prime cost</p>
				<p className='text-sm/5 opacity-70'>Updated every night from your POS and payroll.</p>
				<Popover.Close asChild>
					<Button className='self-end'>Got it</Button>
				</Popover.Close>
			</Popover.Content>
		</Popover.Root>
	</Column>
)
Default.args = { defaultOpen: false }

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Bloom / components / Popover' }
