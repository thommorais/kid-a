import { Card } from '@journ/lotus/card'
import { Stack } from '@journ/lotus/stack'
import { Column } from './frame'

export const Default = () => (
	<Column>
		<Stack.Root defaultValue='small-eatery'>
			<Stack.Item value='high-volume' tone='coral'>
				<Stack.Trigger>High-volume</Stack.Trigger>
				<Stack.Content>
					<Card.Description>Busy venues with fast table turnover.</Card.Description>
				</Stack.Content>
			</Stack.Item>
			<Stack.Item value='neighborhood' tone='indigo'>
				<Stack.Trigger>Neighborhood</Stack.Trigger>
				<Stack.Content>
					<Card.Description>Neighborhood places with regulars.</Card.Description>
				</Stack.Content>
			</Stack.Item>
			<Stack.Item value='small-eatery' tone='yellow'>
				<Stack.Trigger>Small eatery</Stack.Trigger>
				<Stack.Content>
					<Card.Description>Under 20 seats.</Card.Description>
				</Stack.Content>
			</Stack.Item>
		</Stack.Root>
	</Column>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Lotus / components / Stack' }
