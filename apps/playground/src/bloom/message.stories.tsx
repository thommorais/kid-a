import { Message } from '@journ/bloom/message'
import { Column } from './frame'

export const Default = () => (
	<Column>
		<Message.Root>
			<Message.Bubble>
				Labor is <Message.Highlight>28%</Message.Highlight> of revenue.
			</Message.Bubble>
		</Message.Root>
		<Message.Root from='user'>
			<Message.Bubble>Show me the open alerts</Message.Bubble>
		</Message.Root>
	</Column>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Bloom / components / Message' }
