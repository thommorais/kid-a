import type { ReactElement } from 'react'
import { topographic, type TopographicSettings } from '@journ/reckoner-core/arts/topographic'
import { createArtComponent, type ArtProps } from './react/create-art-component'

type TopographicProps = ArtProps<TopographicSettings>

const Topographic: (props: TopographicProps) => ReactElement = createArtComponent(topographic)

export { Topographic }

export type { TopographicProps }
