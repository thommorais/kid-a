import { NavBar } from '@journ/lotus/nav-bar'
import { Page } from '@journ/lotus/page'
import { Home, LineChart, Settings, Wallet } from 'lucide-react'

const items = [
	{ href: '?story=lotus--home', label: 'Home', icon: Home },
	{ href: '?story=lotus--revenue', label: 'Revenue', icon: LineChart },
	{ href: '?story=lotus--reports', label: 'Reports', icon: Wallet },
	{ href: '?story=lotus--categories', label: 'Categories', icon: Settings },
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
