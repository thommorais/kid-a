import { Button } from '@journ/lotus/button'
import { Chip } from '@journ/lotus/chip'
import { Drawer } from '@journ/lotus/drawer'
import { Column } from './frame'

const tags = ['finance', 'weekly']

export const Default = ({ defaultOpen }: { defaultOpen: boolean }) => (
	<Column>
		<Drawer.Root defaultOpen={defaultOpen}>
			<Drawer.Trigger asChild>
				<Button className='self-start'>Open report</Button>
			</Drawer.Trigger>
			<Drawer.Content>
				<Drawer.Title>Prime cost</Drawer.Title>
				<Drawer.Description>Labor is 28% of revenue, 3 points above target.</Drawer.Description>
				<Drawer.Body>
					<div className='flex flex-wrap gap-2'>
						{tags.map(tag => (
							<Chip.Root key={tag} tone='dim'>
								{tag}
							</Chip.Root>
						))}
					</div>
				</Drawer.Body>
				<Drawer.Actions>
					<Drawer.Close asChild>
						<Button>Close</Button>
					</Drawer.Close>
				</Drawer.Actions>
			</Drawer.Content>
		</Drawer.Root>
	</Column>
)
Default.args = { defaultOpen: false }

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Lotus / components / Drawer' }
