import type { ReactElement } from 'react'
import type { ArtProps } from './domain/art'
import { paintedStrata, type PaintedStrataSettings } from './domain/arts/painted-strata'
import { createArtComponent } from './react/create-art-component'

type PaintedStrataProps = ArtProps<PaintedStrataSettings>

const PaintedStrata: (props: PaintedStrataProps) => ReactElement = createArtComponent(paintedStrata)

export { PaintedStrata }

export type { PaintedStrataProps }
