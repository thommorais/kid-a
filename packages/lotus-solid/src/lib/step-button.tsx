import type { JSX } from '@solidjs/web'
import { omit, type Component } from 'solid-js'
import { TouchTarget } from '../touch-target.jsx'
import { cn } from './cn.js'
import { iconButton, type IconButtonVariants } from './icon-button.js'

type StepPartProps = Omit<JSX.ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'> & {
	onClick?: JSX.EventHandler<HTMLButtonElement, MouseEvent>
}

type StepButtonProps = StepPartProps & IconButtonVariants

const stepButton =
	(Part: Component<StepPartProps>, Icon: Component<JSX.SvgSVGAttributes<SVGSVGElement>>) =>
	(props: StepButtonProps): JSX.Element => (
		<Part
			{...omit(props, 'tone', 'size', 'class', 'children')}
			class={iconButton({ tone: props.tone ?? 'ghost', size: props.size ?? 'sm', class: cn(props.class) })}
		>
			<TouchTarget>{props.children ?? <Icon />}</TouchTarget>
		</Part>
	)

export { stepButton }
export type { StepButtonProps }
