import { Checkpoint as Nude, useCheckpoint } from '@journ/ok-computer-solid/checkpoint'
import type { ComponentProps, JSX } from '@solidjs/web'
import { omit } from 'solid-js'
import { button } from './button.jsx'
import { cn } from './lib/cn.js'
import { labelledButton } from './lib/labelled-button.jsx'
import { faintBorder } from './lib/theme.js'

const Root = (props: ComponentProps<typeof Nude.Root>): JSX.Element => (
	<Nude.Root
		{...omit(props, 'class')}
		class={cn('flex min-w-0 items-center gap-3 border-t pt-2', faintBorder, props.class)}
	/>
)
const Label = (props: ComponentProps<typeof Nude.Label>): JSX.Element => (
	<Nude.Label
		{...omit(props, 'class')}
		class={cn('min-w-0 flex-1 truncate font-mono text-xs/5 opacity-70', props.class)}
	/>
)

const Checkpoint = {
	Root,
	Provider: Nude.Provider,
	Label,
	Restore: labelledButton(Nude.Restore, button({ tone: 'ghost' }), 'Restore'),
}

export { Checkpoint, useCheckpoint }
export type { CheckpointContextValue, CheckpointProps } from '@journ/ok-computer-solid/checkpoint'
