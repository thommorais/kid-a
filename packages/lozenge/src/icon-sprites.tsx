import type { ReactElement } from 'react'
import InlineSvg from 'react-inlinesvg'

type IconSpritesProps = {
	src: string
}

/** Fetches the sprite and inlines it, so every Icon on the page can reference its symbols. Render it once. */
const IconSprites = ({ src }: IconSpritesProps): ReactElement => <InlineSvg src={src} />

export { IconSprites }
export type { IconSpritesProps }
