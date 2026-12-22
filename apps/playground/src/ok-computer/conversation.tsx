import type { Prompt } from '@journ/ok-computer/prompt-input'
import { useEffect, useRef, useState } from 'react'
import { Composer, Prompts, Restore, Say, Shell, SourceList } from './compose'
import { kits, type Library } from './kit'

const docs = {
	url: 'https://react.dev',
	title: 'React documentation',
	description: 'Components, state and hooks.',
}
const sources = [docs]
const models = [
	{ value: 'quick', label: 'Quick' },
	{ value: 'deep', label: 'Deep' },
]
const answerText =
	'Use **state** for the unread count. Set it from the message event, so the badge updates when the count changes.\n\n~~~tsx\nconst [unread, setUnread] = useState(0)\nconst badge = <span>{unread}</span>\n~~~'

const Conversation = ({ library }: { library: Library }) => {
	const ui = kits[library]
	const { Context, InlineCitation, ModelSelector, Reasoning, Sources } = ui
	const [model, setModel] = useState('quick')
	const [effort, setEffort] = useState('medium')
	const [turns, setTurns] = useState<readonly string[]>([])
	const [reply, setReply] = useState('')
	const [busy, setBusy] = useState(false)
	const timer = useRef<ReturnType<typeof setInterval>>(undefined)

	useEffect(() => () => clearInterval(timer.current), [])

	const stop = () => {
		clearInterval(timer.current)
		setBusy(false)
	}
	const answer = () => {
		stop()
		const response = `This is a **local demo** using ${model} mode and ${effort} effort. Your message stayed in the browser.`
		setBusy(true)
		setReply('')
		let index = 0
		timer.current = setInterval(() => {
			index += 2
			setReply(response.slice(0, index))
			if (index >= response.length) stop()
		}, 55)
	}
	const send = ({ text, files }: Prompt) => {
		setTurns(list => [...list, [text, ...files.map(file => file.name)].filter(Boolean).join('\n')])
		answer()
	}
	return (
		<Shell
			ui={ui}
			footer={
				<>
					<Prompts
						ui={ui}
						disabled={busy}
						prompts={['Show the diff', 'Run the tests', 'Explain the change']}
						onSelect={text => send({ text, files: [] })}
					/>
					<Composer ui={ui} streaming={busy} onStop={stop} onSubmit={send}>
						<ModelSelector.Root>
							<ModelSelector.Select aria-label='Model' options={models} value={model} onValueChange={setModel} />
							<ModelSelector.Select aria-label='Reasoning effort' value={effort} onValueChange={setEffort} />
						</ModelSelector.Root>
						<Context.Root limit={8192} used={1730}>
							<Context.Trigger />
							<Context.Content>
								<Context.Summary />
								<Context.Meter />
							</Context.Content>
						</Context.Root>
					</Composer>
				</>
			}
		>
			<Say ui={ui} role='user' text='How can we track unread messages in React?' />
			<Say ui={ui} role='assistant' text={answerText}>
				<Reasoning.Root duration={3}>
					<Reasoning.Trigger />
					<Reasoning.Content>Checked how the badge reads the current count.</Reasoning.Content>
				</Reasoning.Root>
			</Say>
			<div>
				More on state{' '}
				<InlineCitation.Root {...docs}>
					<InlineCitation.Trigger />
					<InlineCitation.Content>
						<InlineCitation.Link />
						<InlineCitation.Description />
					</InlineCitation.Content>
				</InlineCitation.Root>
			</div>
			<Sources.Root sources={sources}>
				<Sources.Trigger />
				<Sources.Content>
					<SourceList ui={ui} />
				</Sources.Content>
			</Sources.Root>
			<Restore
				ui={ui}
				label='Initial answer'
				disabled={!turns.length}
				onRestore={() => {
					stop()
					setTurns([])
				}}
			/>
			{turns.map((text, index) => {
				const last = index === turns.length - 1
				return (
					// oxlint-disable-next-line react/no-array-index-key -- turns are only appended or cleared
					<div key={index} className='contents'>
						<Say ui={ui} role='user' text={text} />
						{last && busy && !reply ? (
							<ui.Chat.Pending />
						) : (
							<Say
								ui={ui}
								role='assistant'
								text={last ? reply : 'Local demo complete.'}
								onRetry={last ? answer : undefined}
							/>
						)}
					</div>
				)
			})}
		</Shell>
	)
}

export { Conversation }
