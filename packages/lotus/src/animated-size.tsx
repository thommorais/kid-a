import { AnimatedSize as NudeAnimatedSize, type AnimatedSizeProps as NudeProps } from '@journ/nude/animated-size'
import { cn } from './lib/cn'
import type { JSX } from 'react'

type AnimatedSizeProps = Omit<NudeProps, 'classNames'>

const AnimatedSize = ({ width = false, className, ...props }: AnimatedSizeProps): JSX.Element => (
	<NudeAnimatedSize
		width={width}
		{...props}
		className={cn('overflow-hidden', className)}
		classNames={{ content: cn(width && 'w-fit') }}
	/>
)

export { AnimatedSize }
export type { AnimatedSizeProps }
