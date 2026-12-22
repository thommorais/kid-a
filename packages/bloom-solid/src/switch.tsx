import { Switch as Nude, useSwitch } from '@journ/nude-solid/switch'
import type { ComponentProps, JSX } from '@solidjs/web'
import { cn } from './lib/cn.js'
import { TouchTarget } from './touch-target.jsx'
import { pressReset } from './lib/interactive.js'
import { canvasFill, trackFill } from './lib/theme.js'

const Provider = Nude.Provider
const Root = (props: ComponentProps<typeof Nude.Root>): JSX.Element => (
	<Nude.Root {...props} class={cn(pressReset, 'inline-flex cursor-default items-center gap-3 text-sm', props.class)} />
)
const Control = (props: ComponentProps<typeof Nude.Control>): JSX.Element => (
	<span class='relative inline-flex h-6 w-11 shrink-0 items-center has-disabled:opacity-50'>
		<Nude.Control
			{...props}
			class={cn(
				trackFill,
				'peer absolute inset-0 h-6 w-11 appearance-none rounded-full outline-none transition-colors checked:bg-current focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-bloom-focus disabled:cursor-not-allowed motion-reduce:transition-none',
				props.class,
			)}
		/>
		<TouchTarget />
		<span
			aria-hidden='true'
			data-slot='switch-thumb'
			class={cn(
				canvasFill,
				'pointer-events-none relative mx-0.5 block size-5 rounded-full transition-transform peer-checked:translate-x-5 motion-reduce:transition-none',
			)}
		/>
	</span>
)
const Thumb = (props: ComponentProps<typeof Nude.Thumb>): JSX.Element => (
	<Nude.Thumb
		{...props}
		class={cn(
			canvasFill,
			'pointer-events-none block size-5 rounded-full transition-transform data-[state=checked]:translate-x-5 motion-reduce:transition-none',
			props.class,
		)}
	/>
)
const Indicator = Nude.Indicator
const Switch = { Root, Provider, Control, Thumb, Indicator }

export { Switch, useSwitch }
export type { SwitchProps, SwitchContextValue } from '@journ/nude-solid/switch'
