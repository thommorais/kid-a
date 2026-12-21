import type { JSX } from '@solidjs/web'
import { For, Show } from 'solid-js'
import { TraceList, TraceLine, TraceCollapsible } from './trace.jsx'
export type Todo = { title: string; status: 'pending' | 'in_progress' | 'completed'; description?: string }
export type QueueProps = { todos: readonly Todo[]; streaming?: boolean; class?: string }
export const Queue = (props: QueueProps): JSX.Element => (
	<TraceList class={props.class}>
		<For each={[false, true]}>
			{completed => {
				const items = () => props.todos.filter(todo => (todo.status === 'completed') === completed)
				return (
					<TraceCollapsible
						title={completed ? 'Completed' : 'To do'}
						description={String(items().length)}
						defaultOpen={!completed}
						icon={completed ? '✓' : '○'}
					>
						<TraceList>
							<For each={items()}>
								{todo => {
									const status = () =>
										completed ? 'done' : todo.status === 'in_progress' && props.streaming ? 'running' : 'pending'
									return (
										<Show when={todo.description} fallback={<TraceLine title={todo.title} status={status()} />}>
											<TraceCollapsible title={todo.title} status={status()}>
												{todo.description}
											</TraceCollapsible>
										</Show>
									)
								}}
							</For>
						</TraceList>
					</TraceCollapsible>
				)
			}}
		</For>
	</TraceList>
)
