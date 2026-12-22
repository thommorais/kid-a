import { cn } from '../../lib/cn'
import { interactive } from '../../lib/interactive'
import { line, surface } from '../../lib/theme'

const stack = 'flex min-w-0 flex-col gap-1'
const traceLine = 'flex min-w-0 items-baseline gap-2 text-sm/6 data-[status=skipped]:opacity-60'
const codeFrame: string = cn('flex min-w-0 flex-col overflow-hidden rounded-bloom border', line)
const confirmationFrame: string = cn('flex min-w-0 flex-col gap-3 rounded-bloom p-3', surface)
const smallAction: string = cn(interactive, 'rounded-bloom px-2 py-0.5 font-mono text-xs/5')

export { codeFrame, confirmationFrame, smallAction, stack, traceLine }
