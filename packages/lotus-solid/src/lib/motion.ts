import type { MotionPreset } from '@journ/nude-solid/motion'

const panel: MotionPreset = {
	enter: () => ({ opacity: [0, 1], scale: [0.85, 1], duration: 200, ease: 'outExpo' }),
	exit: () => ({ opacity: [1, 0], scale: [1, 0.85], duration: 150, ease: 'inQuad' }),
	backdrop: 200,
}

const sheet: MotionPreset = {
	enter: () => ({ translateY: ['100%', '0%'], duration: 500, ease: 'cubic-bezier(0.32, 0.72, 0, 1)' }),
	exit: () => ({ translateY: ['0%', '100%'], duration: 500, ease: 'cubic-bezier(0.32, 0.72, 0, 1)' }),
	backdrop: 500,
}

export { panel, sheet }
