import type { JSX } from '@solidjs/web'
import { Show } from 'solid-js'
import { safeUrl } from './lib/links.js'
export type AttachmentProps = { name: string; url?: string; size?: number; onRemove?: () => void; class?: string }
export const Attachment = (props: AttachmentProps): JSX.Element => (
	<span data-slot='ok-attachment' class={props.class}>
		<Show when={props.url && safeUrl(props.url)} fallback={<span>{props.name}</span>}>
			{href => (
				<a href={href()} download={props.name}>
					{props.name}
				</a>
			)}
		</Show>
		<Show when={props.size !== undefined}>
			<small>{props.size} B</small>
		</Show>
		<Show when={props.onRemove}>
			<button type='button' class='ok-action' aria-label={'Remove ' + props.name} onClick={() => props.onRemove?.()}>
				×
			</button>
		</Show>
	</span>
)
