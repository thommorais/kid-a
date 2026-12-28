'use client'

import type { ComponentPropsWithRef, JSX, MouseEvent } from 'react'
import { Slot } from './slot'

type LabelProps = ComponentPropsWithRef<'label'> & { asChild?: boolean }

const Label = ({ asChild, onMouseDown, ...props }: LabelProps): JSX.Element => {
	const Component = asChild ? Slot : 'label'
	const handleMouseDown = (event: MouseEvent<HTMLLabelElement>) => {
		if (event.target instanceof Element && event.target.closest('button, input, select, textarea')) return
		onMouseDown?.(event)
		if (event.detail > 1) event.preventDefault()
	}

	return <Component onMouseDown={handleMouseDown} {...props} />
}

export { Label }
