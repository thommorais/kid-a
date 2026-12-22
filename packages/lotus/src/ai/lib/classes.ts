import { cn } from '../../lib/cn'
import { interactive } from '../../lib/interactive'
import { faintBorder, surface } from '../../lib/theme'

const stack = 'flex min-w-0 flex-col gap-1'
const traceLine = 'flex min-w-0 items-center gap-2.5 text-sm/6 data-[status=skipped]:opacity-70'
const codeFrame: string = cn('flex min-w-0 flex-col overflow-hidden rounded-2xl border', faintBorder)
const confirmationFrame: string = cn('flex min-w-0 flex-col gap-3 rounded-journ p-5', surface)
const smallAction: string = cn(interactive, 'rounded-full px-2.5 py-0.5 font-mono text-xs/5')

export { codeFrame, confirmationFrame, smallAction, stack, traceLine }
