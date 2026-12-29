'use client'

import type { ComponentPropsWithRef, JSX } from 'react'
import { createCheckControl, type CheckProps } from './lib/check-control'
import { Slot } from './lib/slot'

const control = createCheckControl('switch')
const Root: (props: CheckProps<boolean>) => JSX.Element = control.Root
const useSwitch = control.useCheck

const Thumb = ({ asChild, ...props }: ComponentPropsWithRef<'span'> & { asChild?: boolean }): JSX.Element => {
	const Component = asChild ? Slot : 'span'
	return <Component data-slot='switch-thumb' aria-hidden {...useSwitch()} {...props} />
}

export { Root, Thumb }
