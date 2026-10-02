import { NavigationMenu } from '@journ/lotus/navigation-menu'
import { Column } from './frame'

export const Default = () => (
	<Column>
		<NavigationMenu.Root>
			<NavigationMenu.List>
				<NavigationMenu.Item>
					<NavigationMenu.Trigger>Reports</NavigationMenu.Trigger>
					<NavigationMenu.Content>
						<ul className='flex flex-col gap-1'>
							<li>
								<NavigationMenu.Link href='#'>Prime cost</NavigationMenu.Link>
							</li>
							<li>
								<NavigationMenu.Link href='#'>Revenue</NavigationMenu.Link>
							</li>
						</ul>
					</NavigationMenu.Content>
				</NavigationMenu.Item>
				<NavigationMenu.Item>
					<NavigationMenu.Link href='#' active>
						Dashboard
					</NavigationMenu.Link>
				</NavigationMenu.Item>
			</NavigationMenu.List>
		</NavigationMenu.Root>
	</Column>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Lotus / components / Navigation Menu' }
