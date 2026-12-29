'use client'

import { createRequiredContext } from '@journ/lift/required-context'
import { Button } from '@journ/nude/button'
import type { Styled } from '@journ/nude/styled'
import { formatBytes, safeUrl } from '@journ/ok-computer-core/rules'
import type { ComponentPropsWithRef, HTMLAttributes, JSX } from 'react'
import type { ActionProps } from './lib/button-props'

type AttachmentContextValue = {
	state: { name: string; url: string | undefined; size: number | undefined; removable: boolean }
	actions: { remove: () => void }
}
type RootProps = ComponentPropsWithRef<'span'> & {
	name: string
	url?: string
	/** Bytes. */
	size?: number
	onRemove?: () => void
}

const [AttachmentContext, useAttachmentContext] = createRequiredContext<AttachmentContextValue>('Attachment.Root')
const useAttachment: () => AttachmentContextValue = useAttachmentContext

const Root = ({ name, url, size, onRemove, ...props }: RootProps): JSX.Element => (
	<AttachmentContext
		value={{
			state: { name, url, size, removable: onRemove !== undefined },
			actions: { remove: () => onRemove?.() },
		}}
	>
		<span data-slot='attachment' {...props} />
	</AttachmentContext>
)

/** A download link when the URL is safe, plain text otherwise. */
const Name = ({ children, ...props }: HTMLAttributes<HTMLElement>): JSX.Element => {
	const { name, url } = useAttachment().state
	const href = url && safeUrl(url)
	const label = children ?? name
	return href ? (
		<a data-slot='attachment-name' {...props} href={href} download={name}>
			{label}
		</a>
	) : (
		<span data-slot='attachment-name' {...props}>
			{label}
		</span>
	)
}

const Size = ({ children, ...props }: Parameters<Styled<'span'>>[0]): JSX.Element | null => {
	const { size } = useAttachment().state
	if (size === undefined) return null
	return (
		<span data-slot='attachment-size' {...props}>
			{children ?? formatBytes(size)}
		</span>
	)
}

const Remove = (props: ActionProps): JSX.Element | null => {
	const { state, actions } = useAttachment()
	if (!state.removable) return null
	return (
		<Button
			aria-label={`Remove ${state.name}`}
			data-slot='attachment-remove'
			{...props}
			onClick={() => actions.remove()}
		/>
	)
}

export { formatBytes, Name, Remove, Root, Size, useAttachment }
export type { AttachmentContextValue, RootProps }
