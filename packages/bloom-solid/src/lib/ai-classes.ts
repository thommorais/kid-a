import { cn } from './cn.js'
import { line, surface } from './theme.js'

const codeFrame: string = cn('flex min-w-0 flex-col overflow-hidden rounded-bloom border', line)
const confirmationFrame: string = cn('flex min-w-0 flex-col gap-3 rounded-bloom p-3', surface)

export { codeFrame, confirmationFrame }
