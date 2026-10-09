import type { ReactElement } from 'react'
import type { ArtProps } from './domain/art'
import { strands, type StrandsSettings } from './domain/arts/strands'
import { createArtComponent } from './react/create-art-component'

type StrandsProps = ArtProps<StrandsSettings>

const Strands: (props: StrandsProps) => ReactElement = createArtComponent(strands)

export { Strands }

export type { StrandsProps }
