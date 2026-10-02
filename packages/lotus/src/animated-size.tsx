import { AnimatedSize as NudeAnimatedSize, type AnimatedSizeProps as NudeProps } from '@journ/nude/animated-size'
import { cn } from './lib/cn'

type AnimatedSizeProps = Omit<NudeProps, 'classNames'>

const AnimatedSize = ({ width = false, className, ...props }: AnimatedSizeProps) => (
	<NudeAnimatedSize
		width={width}
		{...props}
		className={cn('overflow-hidden', className)}
		classNames={{ content: cn(width && 'w-fit') }}
	/>
)

export { AnimatedSize }
export type { AnimatedSizeProps }
