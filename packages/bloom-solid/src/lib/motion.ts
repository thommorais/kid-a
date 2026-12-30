import type { MotionPreset } from '@journ/nude-solid/motion'

const panel: MotionPreset = {
	enter: () => ({ opacity: [0, 1], scale: [0.97, 1], duration: 100, ease: 'outQuad' }),
	exit: () => ({ opacity: [1, 0], scale: [1, 0.97], duration: 100, ease: 'inQuad' }),
	backdrop: 200,
}

export { createMotion, expand, pop, sheet } from '@journ/nude-solid/motion'
export { panel }
