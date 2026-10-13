import { Avatar } from '@journ/bloom/avatar'
import { Heading } from '@journ/bloom/heading'
import { Sidebar } from '@journ/bloom/sidebar'
import { Text } from '@journ/bloom/text'
import { FileText, HeartPulse, Home, LineChart, MessageCircle, Ruler, Settings, Users } from 'lucide-react'

export const Default = () => (
	<Sidebar.Layout>
		<Sidebar.Root>
			<Sidebar.Header>
				<Avatar.Root>
					<Avatar.Fallback>DG</Avatar.Fallback>
				</Avatar.Root>
				<Heading level={2} size='sm'>
					The Daily Grind
				</Heading>
			</Sidebar.Header>
			<Sidebar.Body>
				<Sidebar.Section>
					<Sidebar.Heading>Overview</Sidebar.Heading>
					<Sidebar.Item href='#' aria-current='page'>
						<Home />
						Dashboard
					</Sidebar.Item>
					<Sidebar.Item href='#'>
						<LineChart />
						Revenue
					</Sidebar.Item>
					<Sidebar.Item href='#'>
						<FileText />
						Reports
					</Sidebar.Item>
				</Sidebar.Section>
				<Sidebar.Section>
					<Sidebar.Heading>Account</Sidebar.Heading>
					<Sidebar.Item href='#'>
						<Settings />
						Settings
					</Sidebar.Item>
				</Sidebar.Section>
			</Sidebar.Body>
			<Sidebar.Footer>
				<Avatar.Root className='size-8'>
					<Avatar.Fallback>H</Avatar.Fallback>
				</Avatar.Root>
				<Text size='sm'>Hanna</Text>
			</Sidebar.Footer>
		</Sidebar.Root>
		<Sidebar.Content>
			<Heading>Dashboard</Heading>
		</Sidebar.Content>
	</Sidebar.Layout>
)

const rail = [
	{ label: 'Home', icon: Home },
	{ label: 'Measures', icon: Ruler },
	{ label: 'Health', icon: HeartPulse },
	{ label: 'Chat', icon: MessageCircle },
	{ label: 'Family', icon: Users },
] as const

export const Rail = () => (
	<Sidebar.Layout>
		<Sidebar.Rail>
			<Sidebar.Header>
				<span className='bg-bloom-coral text-bloom-paper grid size-10 place-items-center text-lg/none font-medium'>
					R
				</span>
			</Sidebar.Header>
			<Sidebar.Body aria-label='Main'>
				{rail.map(({ label, icon: Icon }) => (
					<Sidebar.RailItem
						key={label}
						href='#'
						aria-label={label}
						aria-current={label === 'Home' ? 'page' : undefined}
					>
						<Icon />
					</Sidebar.RailItem>
				))}
			</Sidebar.Body>
			<Sidebar.Footer>
				<Sidebar.RailItem href='#' aria-label='Settings'>
					<Settings />
				</Sidebar.RailItem>
				<Avatar.Root>
					<Avatar.Fallback>M</Avatar.Fallback>
				</Avatar.Root>
			</Sidebar.Footer>
		</Sidebar.Rail>
		<Sidebar.Content>
			<Heading>Dashboard</Heading>
		</Sidebar.Content>
	</Sidebar.Layout>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Bloom / components / Sidebar' }
