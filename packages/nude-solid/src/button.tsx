import type { JSX } from '@solidjs/web'
import { omit } from 'solid-js'

type ButtonProps = Omit<JSX.ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'> & {
	pending?: boolean
	onClick?: JSX.EventHandler<HTMLButtonElement, MouseEvent>
}

const Button = (props: ButtonProps): JSX.Element => (
	<button
		data-slot='button'
		type='button'
		{...omit(props, 'pending', 'onClick')}
		aria-busy={props.pending ? 'true' : undefined}
		data-pending={props.pending || undefined}
		onClick={event => {
			if (props.pending || props.disabled) {
				event.preventDefault()
				return
			}
			props.onClick?.(event)
		}}
	/>
)

export { Button }
export type { ButtonProps }
