import { Avatar } from '@journ/lotus/avatar'
import { Heading } from '@journ/lotus/heading'
import { Sidebar } from '@journ/lotus/sidebar'
import { Text } from '@journ/lotus/text'
import { FileText, Home, LineChart, Settings } from 'lucide-react'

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

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Lotus / components / Sidebar' }
