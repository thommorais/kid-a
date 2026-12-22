import type { ComponentPropsWithRef, JSX, ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { TouchTarget } from '../../touch-target'

/** A button with a default face. The label names it only while that default shows. */
const labelledButton = <P extends ComponentPropsWithRef<'button'>>(
	Part: (props: P) => JSX.Element | null,
	classes: string,
	face: ReactNode,
	label?: string,
): ((props: P) => JSX.Element) => {
	const Labelled = (props: P): JSX.Element => {
		const name = props['aria-label'] ?? (props.children ? undefined : label)
		return (
			<Part {...props} {...(name && { 'aria-label': name })} className={cn(classes, props.className)}>
				<TouchTarget>{props.children ?? face}</TouchTarget>
			</Part>
		)
	}
	return Labelled
}

export { labelledButton }
