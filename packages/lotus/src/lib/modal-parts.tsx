import { Actions as NudeActions, Body as NudeBody } from '@journ/nude/dialog-parts'
import { cn } from './cn'
import type { Styled } from '@journ/nude/styled'

/** Shared by Dialog, AlertDialog and Drawer. */
const Body: Styled<'div'> = ({ className, ...props }) => (
	<NudeBody {...props} className={cn('scrollbar-journ flex flex-col gap-3 overflow-y-auto', className)} />
)

const Actions: Styled<'div'> = ({ className, ...props }) => (
	<NudeActions {...props} className={cn('flex items-center justify-end gap-2', className)} />
)

export { Actions, Body }
