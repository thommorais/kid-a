import { useEffect, useRef } from 'react'
import { mountDemo } from 'virtual:ok-computer-solid-demos'
import '@journ/ok-computer-solid/styles.css'
const Example = ({ example }: { example: 'chat' | 'work' | 'ai-sdk' }) => {
	const ref = useRef<HTMLDivElement>(null)
	useEffect(() => {
		if (ref.current) return mountDemo(ref.current, example)
	}, [example])
	return <div ref={ref} style={{ maxWidth: 680, margin: '2rem auto', height: 'min(80dvh, 48rem)' }} />
}
export const Chat = () => <Example example='chat' />
export const AgentWork = () => <Example example='work' />
export const AiSdk = () => <Example example='ai-sdk' />
export default { title: 'OK Computer Solid / AI Elements' }
