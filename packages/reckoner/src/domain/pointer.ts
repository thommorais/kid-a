type Point = { readonly x: number; readonly y: number }

type Rect = { readonly left: number; readonly top: number; readonly width: number; readonly height: number }

type Size = { readonly width: number; readonly height: number }

const FAR: Point = { x: -1e5, y: -1e5 }

const EASE_PER_SECOND = 12

const ARRIVED = 0.5

const MAX_STEP_SECONDS = 0.1

const isInside = (rect: Rect, point: Point): boolean =>
	point.x >= rect.left && point.x <= rect.left + rect.width && point.y >= rect.top && point.y <= rect.top + rect.height

const toDevicePixels = (rect: Rect, size: Size, point: Point): Point => ({
	x: ((point.x - rect.left) * size.width) / rect.width,
	y: ((point.y - rect.top) * size.height) / rect.height,
})

const easeToward = (from: Point, to: Point, seconds: number): Point => {
	const ease = 1 - Math.exp(-EASE_PER_SECOND * Math.min(MAX_STEP_SECONDS, seconds))
	return { x: from.x + (to.x - from.x) * ease, y: from.y + (to.y - from.y) * ease }
}

const hasArrived = (from: Point, to: Point): boolean => Math.hypot(to.x - from.x, to.y - from.y) <= ARRIVED

export { easeToward, FAR, hasArrived, isInside, toDevicePixels }

export type { Point, Rect, Size }
