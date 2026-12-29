import type { ComponentPropsWithRef, JSX } from 'react'
import { Slot } from './lib/slot'

type DividerProps = ComponentPropsWithRef<'div'> & {
	asChild?: boolean
	orientation?: 'horizontal' | 'vertical'
	decorative?: boolean
}

const Divider = ({ asChild, orientation = 'horizontal', decorative = true, ...props }: DividerProps): JSX.Element => {
	const Component = asChild ? Slot : 'div'
	return (
		<Component
			data-slot='divider'
			data-orientation={orientation}
			role={decorative ? 'none' : 'separator'}
			aria-orientation={!decorative && orientation === 'vertical' ? orientation : undefined}
			{...props}
		/>
	)
}

export { Divider }
