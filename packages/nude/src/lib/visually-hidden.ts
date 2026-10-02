import type { CSSProperties } from 'react'

/** Keeps content available to assistive tech while taking it out of the visual flow. */
const visuallyHidden: CSSProperties = {
	position: 'absolute',
	width: 1,
	height: 1,
	padding: 0,
	margin: -1,
	overflow: 'hidden',
	clip: 'rect(0, 0, 0, 0)',
	whiteSpace: 'nowrap',
	borderWidth: 0,
}

export { visuallyHidden }
