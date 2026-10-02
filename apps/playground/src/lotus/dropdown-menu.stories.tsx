import { Button } from '@journ/lotus/button'
import { DropdownMenu } from '@journ/lotus/dropdown-menu'
import { Ellipsis } from 'lucide-react'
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

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Lotus / components / Dropdown Menu' }
