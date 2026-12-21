import { Collapsible } from '@journ/nude-solid/collapsible'
import type { JSX } from '@solidjs/web'
import { For, Show } from 'solid-js'
export type FileNode = {
	path: string
	name?: string
	children?: readonly FileNode[]
	status?: 'added' | 'modified' | 'deleted'
}
export type FileTreeProps = {
	files: readonly FileNode[]
	selected?: string
	onSelect?: (path: string) => void
	defaultOpen?: boolean
	class?: string
}
export const FileTree = (props: FileTreeProps): JSX.Element => {
	const branch = (files: readonly FileNode[]): JSX.Element => (
		<ul>
			<For each={files} keyed={node => node.path}>
				{node => {
					const name = () => node().name ?? node().path.split('/').pop()
					return (
						<li>
							<Show
								when={node().children}
								fallback={
									<button
										type='button'
										class='ok-action'
										aria-current={props.selected === node().path ? 'true' : undefined}
										onClick={() => props.onSelect?.(node().path)}
									>
										{name()}
										<span class='ok-description'>{node().status}</span>
									</button>
								}
							>
								{children => (
									<Collapsible.Root defaultOpen={props.defaultOpen ?? true}>
										<Collapsible.Trigger class='ok-action'>
											<span class='ok-chevron' aria-hidden='true' />
											{name()}
										</Collapsible.Trigger>
										<Collapsible.Content>{branch(children())}</Collapsible.Content>
									</Collapsible.Root>
								)}
							</Show>
						</li>
					)
				}}
			</For>
		</ul>
	)
	return (
		<div data-slot='ok-files' class={props.class}>
			{branch(props.files)}
		</div>
	)
}
