import { useEffect, useRef } from 'react'
import { mountDemo } from 'virtual:ok-computer-solid-demos'

type Library = 'bloom' | 'lotus'
type Args = { library: Library }

const Example = ({ example, library }: { example: 'chat' | 'work' | 'ai-sdk'; library: Library }) => {
	const ref = useRef<HTMLDivElement>(null)
	useEffect(() => {
		if (ref.current) return mountDemo(ref.current, example, library)
	}, [example, library])
	return <div ref={ref} style={{ maxWidth: 680, margin: '2rem auto', height: 'min(80dvh, 48rem)' }} />
}

const story = (example: 'chat' | 'work' | 'ai-sdk') => {
	const Story = (args: Args) => <Example example={example} library={args.library} />
	Story.args = { library: 'bloom' } satisfies Args
	Story.argTypes = { library: { options: ['bloom', 'lotus'], control: { type: 'radio' } } }
	return Story
}

export const Chat = story('chat')
export const AgentWork = story('work')
export const AiSdk = story('ai-sdk')
export default { title: 'OK Computer Solid / AI Elements' }
