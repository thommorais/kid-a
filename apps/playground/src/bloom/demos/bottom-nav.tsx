import { NavBar } from '@journ/bloom/nav-bar'
import { Page } from '@journ/bloom/page'
import { Home, LineChart, Settings, Wallet } from 'lucide-react'

const items = [
	{ href: '?story=bloom--layouts--home', label: 'Home', icon: Home },
	{ href: '?story=bloom--layouts--revenue', label: 'Revenue', icon: LineChart },
	{ href: '?story=bloom--layouts--reports', label: 'Reports', icon: Wallet },
	{ href: '?story=bloom--layouts--categories', label: 'Categories', icon: Settings },
] as const

const BottomNav = ({ current }: { current: string }) => (
	<Page.Footer>
		<NavBar.Root>
			{items.map(({ href, label, icon: Icon }) => (
				<NavBar.Item key={href} href={href} aria-label={label} aria-current={href === current ? 'page' : undefined}>
					<Icon />
				</NavBar.Item>
			))}
		</NavBar.Root>
	</Page.Footer>
)

export { BottomNav }
