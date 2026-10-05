import { ContextMenu } from '@journ/bloom/context-menu'
import { Column } from './frame'

export const Default = () => (
	<Column>
		<ContextMenu.Root>
			<ContextMenu.Trigger asChild>
				<div className='grid h-24 place-items-center rounded-2xl border border-dashed border-current/25 text-sm opacity-80 select-none'>
					Right click or long press here
				</div>
			</ContextMenu.Trigger>
			<ContextMenu.Content>
				<ContextMenu.Label>Prime cost report</ContextMenu.Label>
				<ContextMenu.Item>Rename</ContextMenu.Item>
				<ContextMenu.Item>Duplicate</ContextMenu.Item>
				<ContextMenu.Separator />
				<ContextMenu.Item disabled>Delete</ContextMenu.Item>
			</ContextMenu.Content>
		</ContextMenu.Root>
	</Column>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Bloom / components / Context Menu' }
