import type { MotionPreset } from '@journ/nude-solid/motion'

const panel: MotionPreset = {
	enter: () => ({ opacity: [0, 1], scale: [0.85, 1], duration: 200, ease: 'outExpo' }),
	exit: () => ({ opacity: [1, 0], scale: [1, 0.85], duration: 150, ease: 'inQuad' }),
	backdrop: 200,
}

export { sheet } from '@journ/nude-solid/motion'
export { panel }
