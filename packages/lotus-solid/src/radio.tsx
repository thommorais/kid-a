import { Radio as Nude, useRadio } from '@journ/nude-solid/radio'
import type { ComponentProps, JSX } from '@solidjs/web'
import { cn } from './lib/cn.js'
import { TouchTarget } from './touch-target.jsx'
import { pressReset } from './lib/interactive.js'

const Provider = Nude.Provider
const Root = (props: ComponentProps<typeof Nude.Root>): JSX.Element => (
	<Nude.Root {...props} class={cn('flex flex-col gap-3 border-0 p-0', props.class)} />
)
const Legend = (props: ComponentProps<typeof Nude.Legend>): JSX.Element => (
	<Nude.Legend {...props} class={cn('mb-3 text-sm/6 font-medium', props.class)} />
)
const Item = (props: ComponentProps<typeof Nude.Item>): JSX.Element => (
	<Nude.Item {...props} class={cn(pressReset, 'inline-flex cursor-default items-center gap-3 text-sm', props.class)} />
)
const Control = (props: ComponentProps<typeof Nude.Control>): JSX.Element => (
	<span class='relative inline-grid size-6 shrink-0 place-items-center has-disabled:opacity-50'>
		<Nude.Control
			{...props}
			class={cn(
				'peer absolute inset-0 size-6 appearance-none rounded-full border-2 border-current/30 outline-none transition-colors checked:border-journ-coral focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-journ-focus disabled:cursor-not-allowed',
				props.class,
			)}
		/>
		<TouchTarget />
		<span
			aria-hidden='true'
			class='bg-journ-coral pointer-events-none size-3 rounded-full opacity-0 peer-checked:opacity-100'
		/>
	</span>
)
const Indicator = (props: ComponentProps<typeof Nude.Indicator>): JSX.Element => (
	<Nude.Indicator {...props} class={cn('block size-3 rounded-full bg-journ-coral', props.class)} />
)
const Radio = { Root, Provider, Legend, Item, Control, Indicator }

export { Radio, useRadio }
export type { RadioProps, RadioContextValue } from '@journ/nude-solid/radio'
