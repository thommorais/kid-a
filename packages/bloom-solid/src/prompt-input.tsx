import { PromptInput as Nude, usePromptInput } from '@journ/ok-computer-solid/prompt-input'
import type { ComponentProps, JSX } from '@solidjs/web'
import { omit } from 'solid-js'
import { button } from './button.jsx'
import { cn } from './lib/cn.js'
import { labelledButton } from './lib/labelled-button.jsx'
import { fieldText } from './lib/text-styles.js'
import { surface } from './lib/theme.js'

const Root = (props: ComponentProps<typeof Nude.Root>): JSX.Element => (
	<Nude.Root
		{...omit(props, 'class')}
		class={cn(
			'flex min-w-0 flex-col gap-2 rounded-bloom p-2 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-bloom-focus',
			surface,
			props.class,
		)}
	/>
)
const Textarea = (props: ComponentProps<typeof Nude.Textarea>): JSX.Element => (
	<Nude.Textarea
		{...omit(props, 'class')}
		class={cn(
			'block min-h-12 w-full resize-none bg-transparent px-2 py-1 text-base/6 outline-none sm:text-sm/6',
			fieldText,
			props.class,
		)}
	/>
)
const Toolbar = (props: JSX.HTMLAttributes<HTMLDivElement>): JSX.Element => (
	<div {...omit(props, 'class')} class={cn('flex flex-wrap items-center gap-2', props.class)} />
)
const round = 'size-9 px-0'

const PromptInput = {
	Root,
	Provider: Nude.Provider,
	Textarea,
	Toolbar,
	Attach: labelledButton(Nude.Attach, button({ tone: 'outline', class: round }), '+', 'Attach files'),
	Submit: labelledButton(Nude.Submit, button({ tone: 'neutral', class: cn(round, 'ml-auto') }), '↑', 'Send'),
	Stop: labelledButton(Nude.Stop, button({ tone: 'neutral', class: cn(round, 'ml-auto') }), '■', 'Stop'),
}

export { PromptInput, usePromptInput }
export type { Prompt, PromptInputContextValue, PromptInputProps } from '@journ/ok-computer-solid/prompt-input'
