import { prefersReducedMotion } from '@journ/lift/prefers-reduced-motion'
import type { Environment } from '../../ports'
import { browserFrames } from './frames'
import { openPointer } from './pointer-source'
import { watchResize, watchVisibility } from './watch-canvas'

const browserEnvironment = (canvas: HTMLCanvasElement): Omit<Environment, 'renderer'> => ({
	frames: browserFrames,
	now: () => performance.now(),
	reducedMotion: prefersReducedMotion,
	openPointer: openPointer(canvas),
	watchResize: watchResize(canvas),
	watchVisibility: watchVisibility(canvas),
})

export { browserEnvironment }
