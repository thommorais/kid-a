import { Divider as NudeDivider } from '@journ/nude/divider'
import type { ComponentPropsWithRef } from 'react'
import { cn } from './lib/cn'

const Divider = ({
	orientation = 'horizontal',
	decorative = true,
	className,
	...props
}: ComponentPropsWithRef<typeof NudeDivider>) => (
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
