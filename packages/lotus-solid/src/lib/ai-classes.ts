import { cn } from './cn.js'
import { faintBorder, surface } from './theme.js'

const codeFrame: string = cn('flex min-w-0 flex-col overflow-hidden rounded-2xl border', faintBorder)
const traceLine = 'flex min-w-0 items-center gap-2.5 text-sm/6 data-[status=skipped]:opacity-70'
const confirmationFrame: string = cn('flex min-w-0 flex-col gap-3 rounded-journ p-5', surface)

export { codeFrame, confirmationFrame, traceLine }
