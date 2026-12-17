import type { MotionPreset } from '@journ/nude-solid/motion'

const panel: MotionPreset = {
	enter: () => ({ opacity: [0, 1], scale: [0.97, 1], duration: 100, ease: 'outQuad' }),
	exit: () => ({ opacity: [1, 0], scale: [1, 0.97], duration: 100, ease: 'inQuad' }),
	backdrop: 200,
}

const sheetEase = 'cubic-bezier(0.32, 0.72, 0, 1)'

const offscreen = (element: HTMLElement) => (element.dataset.side === 'right' ? 'translateX' : 'translateY')

const sheet: MotionPreset = {
	enter: element => ({ [offscreen(element)]: ['100%', '0%'], duration: 500, ease: sheetEase }),
	exit: element => ({ [offscreen(element)]: ['0%', '100%'], duration: 500, ease: sheetEase }),
	backdrop: 500,
}

export { createMotion, expand, pop } from '@journ/nude-solid/motion'
export { panel, sheet }
