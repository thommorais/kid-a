import type { ReactElement } from 'react'
import InlineSvg from 'react-inlinesvg'

type IconSpritesProps = {
	src: string
}

const IconSprites = ({ src }: IconSpritesProps): ReactElement => <InlineSvg src={src} />

export { IconSprites }
export type { IconSpritesProps }
