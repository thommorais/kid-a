import type { ComponentPropsWithRef, JSX, MouseEvent } from 'react'

type ButtonProps = {
	/** Marks the button busy and ignores presses until the work is done. */
	pending?: boolean
} & (({ href?: never } & ComponentPropsWithRef<'button'>) | ({ href: string } & ComponentPropsWithRef<'a'>))

const Button = ({ pending = false, ...props }: ButtonProps): JSX.Element => {
	const busy = {
		'aria-busy': pending || undefined,
		'data-pending': pending || undefined,
		onClick: pending ? (event: MouseEvent) => event.preventDefault() : props.onClick,
	}

	return typeof props.href === 'string' ? (
		<a data-slot='button' {...(props as ComponentPropsWithRef<'a'>)} {...(busy as object)} />
	) : (
		<button data-slot='button' type='button' {...(props as ComponentPropsWithRef<'button'>)} {...(busy as object)} />
	)
}

export { Button }
export type { ButtonProps }
