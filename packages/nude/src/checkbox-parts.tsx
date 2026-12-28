'use client'

import { useRef, type ComponentPropsWithRef, type JSX, type ReactNode } from 'react'
import { createCheckControl, type CheckedState, type CheckProps } from './lib/check-control'
import { useMergedRef } from './lib/merge-refs'
import { usePresence } from './lib/presence'
import { Slot } from './lib/slot'

const control = createCheckControl('checkbox')
const Root: (props: CheckProps<CheckedState>) => JSX.Element = control.Root
const useCheckbox = control.useCheck

type IndicatorProps = ComponentPropsWithRef<'span'> & { asChild?: boolean; forceMount?: boolean }

const Indicator = ({ asChild, forceMount, ref, style, ...props }: IndicatorProps): ReactNode => {
	const Component = asChild ? Slot : 'span'
	const state = useCheckbox()
	const element = useRef<HTMLSpanElement>(null)
	const mergedRef = useMergedRef(element, ref)
	const { present } = usePresence(state['data-state'] !== 'unchecked', element)
	if (!present && !forceMount) return null

	return (
		<Component
			ref={mergedRef}
			data-slot='checkbox-indicator'
			aria-hidden
			style={{ pointerEvents: 'none', ...style }}
			{...state}
			{...props}
		/>
	)
}

export { Root, Indicator }
