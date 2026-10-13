'use client'

import * as Nude from '@journ/nude/field-parts'
import type { ComponentPropsWithRef, JSX } from 'react'
import { cn } from './lib/cn'
import { mutedText } from './lib/text-styles'
import { surfaceTones, type SurfaceTone } from './lib/tones'
import { tv } from './lib/tv'
import type { Styled } from '@journ/nude/styled'

const insetLabel =
	'[&_[data-slot=field-label]]:font-mono [&_[data-slot=field-label]]:text-[0.625rem]/[0.875rem] [&_[data-slot=field-label]]:font-normal [&_[data-slot=field-label]]:tracking-wider [&_[data-slot=field-label]]:uppercase [&_[data-slot=field-label]]:opacity-60'

const insetControl =
	'[&_:is(input,textarea)]:w-full [&_:is(input,textarea)]:rounded-none [&_:is(input,textarea)]:bg-transparent [&_:is(input,textarea)]:p-0 [&_:is(input,textarea)]:text-[0.9375rem]/5 [&_:is(input,textarea)]:outline-none [&_:is(input,textarea)]:focus-visible:outline-none [&_:is(input,textarea)]:aria-invalid:outline-none'

const fieldFrame = tv({
	base: `has-focus-visible:outline-journ-sky data-invalid:outline-journ-coral grid grid-cols-1 items-center gap-x-2.5 gap-y-0.5 rounded-3xl px-4 py-3 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-[[data-slot=field-action]]:grid-cols-[1fr_auto] data-invalid:outline-2 ${insetLabel} ${insetControl}`,
	variants: { tone: surfaceTones },
	defaultVariants: { tone: 'surface' },
})

type FrameProps = ComponentPropsWithRef<'div'> & { tone?: SurfaceTone }

const Root: Styled<typeof Nude.Root> = ({ className, ...props }) => (
	<Nude.Root {...props} className={cn('flex flex-col gap-2', className)} />
)

const Label: Styled<typeof Nude.Label> = ({ className, ...props }) => (
	<Nude.Label {...props} className={cn('text-base/6 font-medium sm:text-sm/6', className)} />
)

const Description: Styled<'p'> = ({ className, ...props }) => (
	<Nude.Description {...props} className={cn(mutedText, className)} />
)

const FieldError: Styled<'p'> = ({ className, ...props }) => (
	<Nude.Error {...props} className={cn('text-sm/5 font-medium text-journ-coral', className)} />
)

const Control: typeof Nude.Control = Nude.Control

const Frame = ({ tone, className, ...props }: FrameProps): JSX.Element => (
	<Nude.Frame {...props} className={fieldFrame({ tone, class: className })} />
)

const Action: Styled<'div'> = ({ className, ...props }) => (
	<Nude.Action
		{...props}
		className={cn(
			'col-start-2 row-span-2 row-start-1 flex items-center gap-2 [&>svg]:size-4 [&>svg]:opacity-40',
			className,
		)}
	/>
)

export { Action, Control, Description, FieldError as Error, Frame, Label, Root }
export type { FrameProps as FieldFrameProps }
