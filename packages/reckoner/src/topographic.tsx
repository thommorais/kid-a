import type { ReactElement } from 'react'
import type { ArtProps } from './domain/art'
import { topographic, type TopographicSettings } from './domain/arts/topographic'
import { createArtComponent } from './react/create-art-component'

type TopographicProps = ArtProps<TopographicSettings>

const Topographic: (props: TopographicProps) => ReactElement = createArtComponent(topographic)

export { Topographic }

export type { TopographicProps }
