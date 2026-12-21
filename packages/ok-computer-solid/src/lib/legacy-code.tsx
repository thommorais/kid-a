/** The props-based code block that Message, Terminal and TestResults use until they move to compound parts. */
import type { JSX } from '@solidjs/web'
import { createMemo, createSignal, For, onCleanup, Show } from 'solid-js'

type CopyButtonProps = { text: string; label?: string }
export const LegacyCopyButton = (props: CopyButtonProps): JSX.Element => {
	const [notice, setNotice] = createSignal('')
	let timer: ReturnType<typeof setTimeout> | undefined
	let disposed = false
	onCleanup(() => {
		disposed = true
		clearTimeout(timer)
	})
	const copy = async () => {
		let result = 'Copied'
		try {
			await navigator.clipboard.writeText(props.text)
		} catch {
			result = 'Copy failed'
		}
		if (disposed) return
		clearTimeout(timer)
		setNotice(result)
		timer = setTimeout(() => setNotice(''), 2000)
	}
	return (
		<button type='button' class='ok-action' onClick={copy} aria-live='polite'>
			{notice() || props.label || 'Copy'}
		</button>
	)
}
type CodeBlockProps = { code: string; language?: string; lineNumbers?: boolean; class?: string }
export const LegacyCodeBlock = (props: CodeBlockProps): JSX.Element => {
	const lines = createMemo(() => props.code.split('\n'))
	return (
		<div data-slot='ok-code' class={props.class}>
			<div class='ok-bar'>
				<span>{props.language}</span>
				<LegacyCopyButton text={props.code} />
			</div>
			<pre>
				<code>
					<Show when={props.lineNumbers !== false} fallback={props.code}>
						<For each={lines()}>
							{(line, index) => (
								<>
									<span class='ok-number' aria-hidden='true'>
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
		</div>
	)
}
