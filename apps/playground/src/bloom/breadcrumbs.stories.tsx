import { Breadcrumbs } from '@journ/bloom/breadcrumbs'
import { Column } from './frame'

export const Default = () => (
	<Column>
		<Breadcrumbs.Root>
			<Breadcrumbs.List>
				<Breadcrumbs.Item>
					<Breadcrumbs.Link href='#'>Journ</Breadcrumbs.Link>
				</Breadcrumbs.Item>
				<Breadcrumbs.Separator />
				<Breadcrumbs.Item>
					<Breadcrumbs.Link href='#'>Dashboard</Breadcrumbs.Link>
				</Breadcrumbs.Item>
				<Breadcrumbs.Separator />
				<Breadcrumbs.Item>
					<Breadcrumbs.Page>Reports</Breadcrumbs.Page>
				</Breadcrumbs.Item>
			</Breadcrumbs.List>
		</Breadcrumbs.Root>
	</Column>
)

export const Display = () => (
	<Column>
		<Breadcrumbs.Root>
			<Breadcrumbs.Display>
				<Breadcrumbs.Item>
					<Breadcrumbs.Link href='#'>Dashboard</Breadcrumbs.Link>
				</Breadcrumbs.Item>
				<Breadcrumbs.Slash />
				<Breadcrumbs.Item>
					<Breadcrumbs.Page>Health</Breadcrumbs.Page>
				</Breadcrumbs.Item>
			</Breadcrumbs.Display>
		</Breadcrumbs.Root>
	</Column>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Bloom / components / Breadcrumbs' }
