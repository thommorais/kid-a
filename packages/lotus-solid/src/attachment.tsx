import { Attachment as Nude, formatBytes, useAttachment } from '@journ/ok-computer-solid/attachment'
import type { ComponentProps, JSX } from '@solidjs/web'
import { omit } from 'solid-js'
import { cn } from './lib/cn.js'
import { interactive } from './lib/interactive.js'
import { labelledButton } from './lib/labelled-button.jsx'
import { faintBorder } from './lib/theme.js'

const Root = (props: ComponentProps<typeof Nude.Root>): JSX.Element => (
	<Nude.Root
		{...omit(props, 'class')}
		class={cn(
			'inline-flex max-w-full min-w-0 items-center gap-1.5 rounded-full border py-0.5 pr-0.5 pl-2.5 text-xs/5',
			faintBorder,
			props.class,
		)}
	/>
)
const Name = (props: ComponentProps<typeof Nude.Name>): JSX.Element => (
	<Nude.Name
		{...omit(props, 'class')}
		class={cn('min-w-0 truncate [&[href]]:underline-offset-2 [&[href]]:hover:underline', props.class)}
	/>
)
const Size = (props: ComponentProps<typeof Nude.Size>): JSX.Element => (
	<Nude.Size {...omit(props, 'class')} class={cn('shrink-0 font-mono tabular-nums opacity-70', props.class)} />
)

const Attachment = {
	Root,
	Provider: Nude.Provider,
	Name,
	Size,
	Remove: labelledButton(Nude.Remove, cn(interactive, 'rounded-xl px-1.5'), '×'),
}

export { Attachment, formatBytes, useAttachment }
export type { AttachmentContextValue, AttachmentProps } from '@journ/ok-computer-solid/attachment'
