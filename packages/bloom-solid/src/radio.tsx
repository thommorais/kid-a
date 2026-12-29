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
	<span class='relative inline-grid size-4 shrink-0 place-items-center has-disabled:opacity-50'>
		<Nude.Control
			{...props}
			class={cn(
				'peer absolute inset-0 size-4 appearance-none rounded-full border border-current outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-bloom-focus disabled:cursor-not-allowed',
				props.class,
			)}
		/>
		<TouchTarget />
		<span
			aria-hidden='true'
			class='pointer-events-none size-2 rounded-full bg-current opacity-0 peer-checked:opacity-100'
		/>
	</span>
)
const Indicator = (props: ComponentProps<typeof Nude.Indicator>): JSX.Element => (
	<Nude.Indicator {...props} class={cn('block size-2 rounded-full bg-current', props.class)} />
)
const Radio = { Root, Provider, Legend, Item, Control, Indicator }

export { Radio, useRadio }
export type { RadioProps, RadioContextValue } from '@journ/nude-solid/radio'
