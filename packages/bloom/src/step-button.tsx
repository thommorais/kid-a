import type { LucideIcon } from 'lucide-react'
import type { JSX } from 'react'
import type { IconButtonProps } from './icon-button'
import { iconButton } from './icon-button'
import { TouchTarget } from './touch-target'

type StepButtonStyle = Pick<IconButtonProps, 'tone' | 'size' | 'className' | 'children'>

type StepButtonProps = { className: string; children: JSX.Element }

const stepButton = (
	Icon: LucideIcon,
	{ tone = 'ghost', size = 'sm', className, children }: StepButtonStyle,
): StepButtonProps => ({
	className: iconButton({ tone, size, class: className }),
	children: <TouchTarget>{children ?? <Icon />}</TouchTarget>,
})

export { stepButton }
