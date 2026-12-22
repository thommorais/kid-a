import { Button, type ButtonProps } from '@journ/nude-solid/button'
import type { JSX } from '@solidjs/web'
import { omit, Show } from 'solid-js'
import { safeUrl } from '@journ/ok-computer-core/rules'
import { createPartContext } from './lib/part-context.jsx'

type AttachmentContextValue = {
	state: {
		readonly name: string
		readonly url: string | undefined
		readonly size: number | undefined
		readonly removable: boolean
	}
	actions: { remove: () => void }
}
type AttachmentProps = JSX.HTMLAttributes<HTMLSpanElement> & {
	name: string
	url?: string
	/** Bytes. */
	size?: number
	onRemove?: () => void
}

const formatBytes = (bytes: number): string => {
	if (bytes < 1024) return `${bytes} B`
	if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
	return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

const { Provider, use: useAttachment } = createPartContext<AttachmentContextValue>()

const Root = (props: AttachmentProps): JSX.Element => (
	<Provider
		state={{
			get name() {
				return props.name
			},
			get url() {
				return props.url
			},
			get size() {
				return props.size
			},
			get removable() {
				return !!props.onRemove
			},
		}}
		actions={{ remove: () => props.onRemove?.() }}
	>
		<span {...omit(props, 'name', 'url', 'size', 'onRemove')} data-slot='attachment' />
	</Provider>
)

const Name = (props: Omit<JSX.HTMLAttributes<HTMLElement>, 'ref'>): JSX.Element => {
	const context = useAttachment()
	return (
		<Show
			when={context.state.url && safeUrl(context.state.url)}
			fallback={
				<span {...omit(props, 'children')} data-slot='attachment-name'>
					{props.children ?? context.state.name}
				</span>
			}
		>
			{href => (
				<a {...omit(props, 'children')} href={href()} download={context.state.name} data-slot='attachment-name'>
					{props.children ?? context.state.name}
				</a>
			)}
		</Show>
	)
}

const Size = (props: JSX.HTMLAttributes<HTMLSpanElement>): JSX.Element => {
	const context = useAttachment()
	return (
		<Show when={context.state.size !== undefined}>
			<span {...omit(props, 'children')} data-slot='attachment-size'>
				{props.children ?? formatBytes(context.state.size ?? 0)}
			</span>
		</Show>
	)
}

const Remove = (props: Omit<ButtonProps, 'onClick'>): JSX.Element => {
	const context = useAttachment()
	return (
		<Show when={context.state.removable}>
			<Button
				{...props}
				aria-label={props['aria-label'] ?? `Remove ${context.state.name}`}
				data-slot='attachment-remove'
				onClick={() => context.actions.remove()}
			/>
		</Show>
	)
}

const Attachment = { Root, Provider, Name, Size, Remove }

export { Attachment, formatBytes, useAttachment }
export type { AttachmentContextValue, AttachmentProps }
