import type { ComponentType } from 'react'
import { AiSdkConversation } from './ai-sdk'
import { Conversation } from './conversation'
import type { Library } from './kit'
import { AgentWork as Work } from './work'

type Args = { library: Library }

const story = (Demo: ComponentType<Args>) => {
	const Story = ({ library }: Args) => (
		<div style={{ maxWidth: 680, margin: '2rem auto', height: 'min(80dvh, 48rem)' }}>
			<Demo library={library} />
		</div>
	)
	Story.args = { library: 'bloom' } satisfies Args
	Story.argTypes = { library: { options: ['bloom', 'lotus'], control: { type: 'radio' } } }
	return Story
}

export const Chat = story(Conversation)
export const AgentWork = story(Work)
export const AiSdk = story(AiSdkConversation)

// oxlint-disable-next-line import/no-default-export -- Ladle reads the story group from the default export
export default { title: 'OK Computer / AI Elements' }
