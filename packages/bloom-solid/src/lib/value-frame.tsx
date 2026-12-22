import type { ComponentProps, JSX, ValidComponent } from '@solidjs/web'
import { omit, Show, type Component } from 'solid-js'
import { CodeBlock } from '../code-block.jsx'
import { codeFrame } from './ai-classes.js'
import { cn } from './cn.js'

const valueFrame = <T extends ValidComponent>(Part: T, label: string) => {
	const Primitive = Part as unknown as Component<Record<string, unknown>>
	return (props: ComponentProps<T>): JSX.Element => {
		const own = props as { class?: JSX.ClassValue; children?: JSX.Element }
		return (
			<Primitive {...omit(props as Record<string, unknown>, 'class', 'children')} class={cn(codeFrame, own.class)}>
				<Show
					when={own.children}
					fallback={
						<>
							<CodeBlock.Header>
								<CodeBlock.Language>{label}</CodeBlock.Language>
								<CodeBlock.Copy />
							</CodeBlock.Header>
							<CodeBlock.Code lineNumbers={false} />
						</>
					}
				>
					{own.children}
				</Show>
			</Primitive>
		)
	}
}

export { valueFrame }
