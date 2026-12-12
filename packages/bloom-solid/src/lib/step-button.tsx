import type { JSX } from '@solidjs/web'
import { omit, type Component } from 'solid-js'
import { iconButton, type IconButtonProps } from '../icon-button.jsx'
import { TouchTarget } from '../touch-target.jsx'
import { cn } from './cn.js'

type StepPartProps = Omit<JSX.ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'> & {
	onClick?: JSX.EventHandler<HTMLButtonElement, MouseEvent>
}

type StepButtonProps = StepPartProps & Pick<IconButtonProps, 'tone' | 'size'>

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
