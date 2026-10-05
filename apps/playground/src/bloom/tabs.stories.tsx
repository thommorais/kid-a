import { Card } from '@journ/bloom/card'
import { Tabs } from '@journ/bloom/tabs'
import { Column } from './frame'

const periods = [
	{ value: 'day', label: 'Day', body: 'Revenue so far today.' },
	{ value: 'week', label: 'Week', body: 'Revenue for the current week.' },
	{ value: 'month', label: 'Month', body: 'Revenue for the current month.' },
]

export const Default = () => (
	<Column>
		<Tabs.Root defaultValue='day'>
			<Tabs.List>
				{periods.map(period => (
					<Tabs.Trigger key={period.value} value={period.value}>
						{period.label}
					</Tabs.Trigger>
				))}
			</Tabs.List>
			{periods.map(period => (
				<Tabs.Content key={period.value} value={period.value}>
					<Card.Description>{period.body}</Card.Description>
				</Tabs.Content>
			))}
		</Tabs.Root>
	</Column>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Bloom / components / Tabs' }
