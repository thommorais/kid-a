import type { FrameLoop } from '../../ports'

const browserFrames: FrameLoop = {
	request: callback => requestAnimationFrame(callback),
	cancel: handle => cancelAnimationFrame(handle),
}

export { browserFrames }
