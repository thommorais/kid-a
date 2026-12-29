import { Checkbox as Nude, useCheckbox } from '@journ/nude-solid/checkbox'
import type { ComponentProps, JSX } from '@solidjs/web'
import { omit } from 'solid-js'
import { cn } from './lib/cn.js'
import { TouchTarget } from './touch-target.jsx'
import { Check } from './lib/icons.jsx'
import { pressReset } from './lib/interactive.js'

const Provider = Nude.Provider
const Root = (props: ComponentProps<typeof Nude.Root>): JSX.Element => (
	<Nude.Root {...props} class={cn(pressReset, 'inline-flex cursor-default items-center gap-3 text-sm', props.class)} />
)
const Control = (props: ComponentProps<typeof Nude.Control>): JSX.Element => (
	<span class='relative inline-grid size-6 shrink-0 place-items-center has-disabled:opacity-50'>
		<Nude.Control
			{...props}
			class={cn(
				'peer absolute inset-0 size-6 appearance-none rounded-lg border-2 border-current/30 outline-none transition-colors checked:border-journ-coral checked:bg-journ-coral focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-journ-focus disabled:cursor-not-allowed',
				props.class,
			)}
		/>
		<TouchTarget />
		<Check class='text-journ-ink pointer-events-none relative size-4 opacity-0 peer-checked:opacity-100' />
	</span>
)
const Indicator = (props: ComponentProps<typeof Nude.Indicator>): JSX.Element => (
	<Nude.Indicator
		{...omit(props, 'children', 'class')}
		class={cn('inline-grid place-items-center [&>svg]:size-4', props.class)}
	>
		{props.children ?? <Check />}
	</Nude.Indicator>
)
const Thumb = Nude.Thumb
const Checkbox = { Root, Provider, Control, Indicator, Thumb }

export { Checkbox, useCheckbox }
export type { CheckboxProps, CheckboxContextValue } from '@journ/nude-solid/checkbox'
