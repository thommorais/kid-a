import { NavBar } from '@journ/lotus/nav-bar'
import { Page } from '@journ/lotus/page'
import { Home, LineChart, Settings, Wallet } from 'lucide-react'

const items = [
	{ label: 'Home', icon: Home },
	{ label: 'Revenue', icon: LineChart },
	{ label: 'Reports', icon: Wallet },
	{ label: 'Categories', icon: Settings },
] as const

export const Default = ({ current }: { current: (typeof items)[number]['label'] }) => (
	<Page.Root>
		<Page.Content>
			<Page.Footer>
				<NavBar.Root>
					{items.map(({ label, icon: Icon }) => (
						<NavBar.Item key={label} href='#' aria-label={label} aria-current={label === current ? 'page' : undefined}>
							<Icon />
						</NavBar.Item>
					))}
				</NavBar.Root>
			</Page.Footer>
		</Page.Content>
	</Page.Root>
)
Default.args = { current: 'Home' }
Default.argTypes = { current: { options: items.map(item => item.label), control: { type: 'radio' } } }

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Lotus / components / Nav Bar' }
