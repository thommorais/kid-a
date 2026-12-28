import type { Environment } from '../../ports'
import { browserFrames } from './frames'
import { openPointer } from './pointer-source'
import { watchResize, watchVisibility } from './watch-canvas'

const browserEnvironment = (
	canvas: HTMLCanvasElement,
	reducedMotion: () => boolean,
): Omit<Environment, 'renderer'> => ({
	frames: browserFrames,
	now: () => performance.now(),
	reducedMotion,
	openPointer: openPointer(canvas),
	watchResize: watchResize(canvas),
	watchVisibility: watchVisibility(canvas),
})

export { browserEnvironment }
