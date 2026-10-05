import { Actions as NudeActions, Body as NudeBody } from '@journ/nude/dialog-parts'
import type { ComponentPropsWithRef } from 'react'
import { cn } from './cn'

/** Shared by Dialog, AlertDialog and Drawer. */
const Body = ({ className, ...props }: ComponentPropsWithRef<'div'>) => (
	<NudeBody {...props} className={cn('scrollbar-bloom flex flex-col gap-3 overflow-y-auto', className)} />
)

const Actions = ({ className, ...props }: ComponentPropsWithRef<'div'>) => (
	<NudeActions {...props} className={cn('flex items-center justify-end gap-2', className)} />
)

export { Actions, Body }
