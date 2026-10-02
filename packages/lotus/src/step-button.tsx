import type { LucideIcon } from 'lucide-react'
import type { IconButtonProps } from './icon-button'
import { iconButton } from './icon-button'
import { TouchTarget } from './touch-target'

type StepButtonStyle = Pick<IconButtonProps, 'tone' | 'size' | 'className' | 'children'>

/** The small ghost icon button look behind every previous, next, minus and plus control. Spread it on the nude step part. */
const stepButton = (Icon: LucideIcon, { tone = 'ghost', size = 'sm', className, children }: StepButtonStyle) => ({
	className: iconButton({ tone, size, class: className }),
	children: <TouchTarget>{children ?? <Icon />}</TouchTarget>,
})

export { stepButton }
