import { Divider as NudeDivider } from '@journ/nude/divider'
import { cn } from './lib/cn'
import type { Styled } from '@journ/nude/styled'

const Divider: Styled<typeof NudeDivider> = ({
	orientation = 'horizontal',
	decorative = true,
	className,
	...props
}) => (
	<NudeDivider
		orientation={orientation}
		decorative={decorative}
		{...props}
		className={cn(
			'shrink-0 bg-current/15 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-px',
			className,
		)}
	/>
)

export { Divider }
