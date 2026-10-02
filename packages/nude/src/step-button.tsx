import { IconButton, type IconButtonProps } from './icon-button'

type StepButtonProps = Omit<IconButtonProps, 'onClick'> & {
	/** Runs after the caller's own `onClick`. */
	onStep: () => void
	onClick?: IconButtonProps['onClick']
}

/** The icon button behind every previous, next, minus and plus control. */
const StepButton = ({ onStep, onClick, ...props }: StepButtonProps) => (
	<IconButton
		{...props}
		onClick={event => {
			onClick?.(event)
			onStep()
		}}
	/>
)

export { StepButton }
export type { StepButtonProps }
