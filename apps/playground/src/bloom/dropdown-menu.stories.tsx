import { Button } from '@journ/bloom/button'
import { DropdownMenu } from '@journ/bloom/dropdown-menu'
import { Ellipsis } from 'lucide-react'
import { useState } from 'react'
import { Column } from './frame'

export const Default = ({ defaultOpen }: { defaultOpen: boolean }) => (
	<Column>
		<DropdownMenu.Root defaultOpen={defaultOpen}>
			<DropdownMenu.Trigger asChild>
				<Button className='self-start'>
					<Ellipsis />
					Actions
				</Button>
			</DropdownMenu.Trigger>
			<DropdownMenu.Content align='start'>
				<DropdownMenu.Label>Prime cost report</DropdownMenu.Label>
				<DropdownMenu.Item>Rename</DropdownMenu.Item>
				<DropdownMenu.Item>Duplicate</DropdownMenu.Item>
				<DropdownMenu.Separator />
				<DropdownMenu.Item disabled>Delete</DropdownMenu.Item>
			</DropdownMenu.Content>
		</DropdownMenu.Root>
	</Column>
)
Default.args = { defaultOpen: false }

export const Radio = ({ defaultOpen }: { defaultOpen: boolean }) => {
	const [order, setOrder] = useState('newest')

	return (
		<Column>
			<DropdownMenu.Root defaultOpen={defaultOpen}>
				<DropdownMenu.Trigger asChild>
					<Button className='self-start'>Sort</Button>
				</DropdownMenu.Trigger>
				<DropdownMenu.Content align='start'>
					<DropdownMenu.Label>Sort by</DropdownMenu.Label>
					<DropdownMenu.RadioGroup value={order} onValueChange={setOrder}>
						{['newest', 'oldest', 'name'].map(option => (
							<DropdownMenu.RadioItem key={option} value={option} className='capitalize'>
								{option}
								<DropdownMenu.ItemIndicator />
							</DropdownMenu.RadioItem>
						))}
					</DropdownMenu.RadioGroup>
				</DropdownMenu.Content>
			</DropdownMenu.Root>
		</Column>
	)
}
Radio.args = { defaultOpen: true }

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Bloom / components / Dropdown Menu' }
