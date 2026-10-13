import { ListRow } from '@journ/bloom/list-row'
import { Message } from '@journ/bloom/message'
import { ChevronRight } from 'lucide-react'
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

export const Conversation = () => (
	<Column>
		<Message.Root>
			<Message.Bubble>
				I read 34 of Helena's records. Ask about vaccines, exams, medication or milestones.
			</Message.Bubble>
		</Message.Root>
		<Message.Suggestions aria-label='Suggested questions'>
			<Message.Suggestion>Is she up to date on her vaccines?</Message.Suggestion>
			<Message.Suggestion>What changed since the last appointment?</Message.Suggestion>
		</Message.Suggestions>
		<Message.Root from='user'>
			<Message.Bubble>When was the last hepatitis A dose and when is the next one due?</Message.Bubble>
		</Message.Root>
		<Message.Root>
			<Message.Bubble>
				The first dose was on 19/07/2025, at 18 months. The second is due on 29/03/2026, 23 days from now.
				<Message.Sources>
					<ListRow.Link tone='soft' href='#source'>
						<ListRow.Leading>
							<span className='bg-bloom-coral size-2 rounded-full' />
						</ListRow.Leading>
						<ListRow.Content>
							<ListRow.Subtitle>Source · vaccination record</ListRow.Subtitle>
							<ListRow.Title>Hepatitis A, first dose, 19/07/2025</ListRow.Title>
						</ListRow.Content>
						<ListRow.Trailing>
							<ChevronRight />
						</ListRow.Trailing>
					</ListRow.Link>
				</Message.Sources>
			</Message.Bubble>
		</Message.Root>
	</Column>
)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'Bloom / components / Message' }
