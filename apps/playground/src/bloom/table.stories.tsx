import { Table } from '@journ/bloom/table'
import { Frame } from './frame'

const rows = [
	{ day: 'Mon', revenue: '4,210', labor: '27%' },
	{ day: 'Tue', revenue: '3,980', labor: '29%' },
	{ day: 'Wed', revenue: '4,550', labor: '26%' },
]

export const Default = () => (
	<Frame>
		<Table.Root className='max-w-2xl'>
			<Table.Caption>Last three days</Table.Caption>
			<Table.Head>
				<Table.Row>
					<Table.Header>Day</Table.Header>
					<Table.Header>Revenue</Table.Header>
					<Table.Header>Labor</Table.Header>
				</Table.Row>
			</Table.Head>
			<Table.Body>
				{rows.map(row => (
					<Table.Row key={row.day}>
						<Table.Cell>{row.day}</Table.Cell>
						<Table.Cell>{row.revenue}</Table.Cell>
						<Table.Cell>{row.labor}</Table.Cell>
					</Table.Row>
				))}
			</Table.Body>
		</Table.Root>
	</Frame>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Bloom / components / Table' }
