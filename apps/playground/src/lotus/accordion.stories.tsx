import { Accordion } from '@journ/lotus/accordion'
import { Column } from './frame'

const items = [
	{ value: 'labor', title: 'Labor cost', body: 'Labor is 28% of revenue this week, 3 points above target.' },
	{ value: 'aov', title: 'Average order value', body: 'AOV is $18.50, up 2,4% versus last week.' },
	{ value: 'inventory', title: 'Inventory risk', body: 'Two items will run out before the next delivery.' },
]

export const Single = () => (
	<Column>
		<Accordion.Root type='single' collapsible defaultValue='labor'>
			{items.map(item => (
				<Accordion.Item key={item.value} value={item.value}>
					<Accordion.Trigger>{item.title}</Accordion.Trigger>
					<Accordion.Content>{item.body}</Accordion.Content>
				</Accordion.Item>
			))}
		</Accordion.Root>
	</Column>
)

export const Multiple = () => (
	<Column>
		<Accordion.Root type='multiple' defaultValue={['labor', 'inventory']}>
			{items.map(item => (
				<Accordion.Item key={item.value} value={item.value}>
					<Accordion.Trigger>{item.title}</Accordion.Trigger>
					<Accordion.Content>{item.body}</Accordion.Content>
				</Accordion.Item>
			))}
		</Accordion.Root>
	</Column>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Lotus / components / Accordion' }
