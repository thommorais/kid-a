import type { ReactElement } from 'react'
import { orrery, type OrrerySettings } from '@journ/reckoner-core/arts/orrery'
import { createArtComponent, type ArtProps } from './react/create-art-component'

type OrreryProps = ArtProps<OrrerySettings>

const Orrery: (props: OrreryProps) => ReactElement = createArtComponent(orrery)

export { Orrery }

export type { OrreryProps }
