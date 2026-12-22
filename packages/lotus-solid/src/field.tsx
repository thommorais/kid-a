import { Field as Nude, useField } from '@journ/nude-solid/field'
import type { ComponentProps, JSX } from '@solidjs/web'
import { omit } from 'solid-js'
import { field } from './input.jsx'
import { cn } from './lib/cn.js'
import { mutedText } from './lib/text-styles.js'
import { surfaceTones, type SurfaceTone } from './lib/tones.js'
import { tv } from './lib/tv.js'

const insetLabel =
	'[&_[data-slot=field-label]]:font-mono [&_[data-slot=field-label]]:text-[0.625rem]/[0.875rem] [&_[data-slot=field-label]]:font-normal [&_[data-slot=field-label]]:tracking-wider [&_[data-slot=field-label]]:uppercase [&_[data-slot=field-label]]:opacity-60'
const insetControl =
	'[&_:is(input,textarea)]:w-full [&_:is(input,textarea)]:rounded-none [&_:is(input,textarea)]:bg-transparent [&_:is(input,textarea)]:p-0 [&_:is(input,textarea)]:text-[0.9375rem]/5 [&_:is(input,textarea)]:outline-none [&_:is(input,textarea)]:focus-visible:outline-none [&_:is(input,textarea)]:aria-invalid:outline-none'
const fieldFrame = tv({
	base: `has-focus-visible:outline-journ-focus has-[[aria-invalid=true]]:outline-journ-coral grid grid-cols-1 items-center gap-x-2.5 gap-y-0.5 rounded-3xl px-4 py-3 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-[[aria-invalid=true]]:outline-2 has-[[data-slot=field-action]]:grid-cols-[1fr_auto] ${insetLabel} ${insetControl}`,
	variants: { tone: surfaceTones },
	defaultVariants: { tone: 'surface' },
})
const Provider = Nude.Provider
const Root = (props: ComponentProps<typeof Nude.Root>): JSX.Element => (
	<Nude.Root {...props} class={cn('flex flex-col gap-2', props.class)} />
)
const Label = (props: ComponentProps<typeof Nude.Label>): JSX.Element => (
	<Nude.Label {...props} class={cn('text-base/6 font-medium sm:text-sm/6', props.class)} />
)
const Control = (props: ComponentProps<typeof Nude.Control>): JSX.Element => (
	<Nude.Control {...props} class={cn(field, 'rounded-full', props.class)} />
)
const Description = (props: ComponentProps<typeof Nude.Description>): JSX.Element => (
	<Nude.Description {...props} class={cn(mutedText, props.class)} />
)
const FieldError = (props: ComponentProps<typeof Nude.Error>): JSX.Element => (
	<Nude.Error {...props} class={cn('text-sm/5 font-medium text-journ-coral', props.class)} />
)
type FieldFrameProps = ComponentProps<typeof Nude.Frame> & { tone?: SurfaceTone }
const Frame = (props: FieldFrameProps): JSX.Element => (
	<Nude.Frame {...omit(props, 'tone', 'class')} class={fieldFrame({ tone: props.tone, class: cn(props.class) })} />
)
const Action = (props: ComponentProps<typeof Nude.Action>): JSX.Element => (
	<Nude.Action
		{...props}
		class={cn(
			'col-start-2 row-span-2 row-start-1 flex items-center gap-2 [&>svg]:size-4 [&>svg]:opacity-40',
			props.class,
		)}
	/>
)
const Field = { Root, Provider, Label, Control, Description, Error: FieldError, Frame, Action }

export { Field, useField }
export type { FieldFrameProps }
export type { FieldProps, FieldContextValue } from '@journ/nude-solid/field'
