import { Button, type ButtonProps } from '@journ/nude-solid/button'
import { composeEventHandlers } from '@journ/nude-solid/events'
import { part } from '@journ/nude-solid/part'
import type { JSX } from '@solidjs/web'
import {
	createContext,
	createMemo,
	createSignal,
	For,
	omit,
	onCleanup,
	Show,
	useContext,
	type ParentProps,
} from 'solid-js'

type CopyStatus = 'idle' | 'copied' | 'failed'
type CopyButtonContextValue = { state: { readonly status: CopyStatus } }
type CopyButtonProps = Omit<ButtonProps, 'type'> & { text: string }

const CopyContext = createContext<CopyButtonContextValue>({ state: { status: 'idle' } })
const useCopyButton = (): CopyButtonContextValue => useContext(CopyContext)

/** Copies `text` and holds the result in `data-state` for two seconds. */
const CopyButton = (props: CopyButtonProps): JSX.Element => {
	const [status, setStatus] = createSignal<CopyStatus>('idle')
	let timer: ReturnType<typeof setTimeout> | undefined
	let disposed = false
	onCleanup(() => {
		disposed = true
		clearTimeout(timer)
	})
	const copy = async () => {
		let result: CopyStatus = 'copied'
		try {
			await navigator.clipboard.writeText(props.text)
		} catch {
			result = 'failed'
		}
		if (disposed) return
		clearTimeout(timer)
		setStatus(result)
		timer = setTimeout(() => setStatus('idle'), 2000)
	}
	return (
		<CopyContext
			value={{
				state: {
					get status() {
						return status()
					},
				},
			}}
		>
			<Button
				{...omit(props, 'text', 'onClick')}
				data-slot='copy-button'
				data-state={status()}
				aria-live='polite'
				onClick={event => composeEventHandlers(props.onClick, () => void copy())(event)}
			/>
		</CopyContext>
	)
}

type CodeBlockContextValue = { state: { readonly code: string; readonly language: string | undefined } }
type CodeBlockProps = JSX.HTMLAttributes<HTMLDivElement> & { code: string; language?: string }

const Context = createContext<CodeBlockContextValue>()
const useCodeBlock = (): CodeBlockContextValue => useContext(Context)
const Provider = (props: ParentProps<CodeBlockContextValue>): JSX.Element => (
	<Context value={props}>{props.children}</Context>
)

const Root = (props: CodeBlockProps): JSX.Element => (
	<Provider
		state={{
			get code() {
				return props.code
			},
			get language() {
				return props.language
			},
		}}
	>
		<div {...omit(props, 'code', 'language')} data-slot='code-block' data-language={props.language} />
	</Provider>
)

const Language = (props: JSX.HTMLAttributes<HTMLSpanElement>): JSX.Element => {
	const context = useCodeBlock()
	return (
		<span {...omit(props, 'children')} data-slot='code-block-language'>
			{props.children ?? context.state.language}
		</span>
	)
}

const Copy = (props: Omit<CopyButtonProps, 'text'>): JSX.Element => {
	const context = useCodeBlock()
	return <CopyButton {...props} text={context.state.code} />
}

const Code = (props: JSX.HTMLAttributes<HTMLPreElement> & { lineNumbers?: boolean }): JSX.Element => {
	const context = useCodeBlock()
	const lines = createMemo(() => context.state.code.split('\n'))
	return (
		<pre {...omit(props, 'lineNumbers')} data-slot='code-block-code'>
			<code>
				<Show when={props.lineNumbers !== false} fallback={context.state.code}>
					<For each={lines()}>
						{(line, index) => (
							<>
								<span data-slot='code-block-line-number' aria-hidden='true'>
									{index() + 1}
								</span>
								{line}
								{index() < lines().length - 1 ? '\n' : ''}
							</>
						)}
					</For>
				</Show>
			</code>
		</pre>
	)
}

const CodeBlock = { Root, Provider, Header: part('div', 'code-block-header'), Language, Copy, Code }

export { CodeBlock, CopyButton, useCodeBlock, useCopyButton }
export type { CodeBlockContextValue, CodeBlockProps, CopyButtonContextValue, CopyButtonProps, CopyStatus }
