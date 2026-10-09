import type { ReactElement } from 'react'
import type { ArtProps } from './domain/art'
import { orrery, type OrrerySettings } from './domain/arts/orrery'
import { createArtComponent } from './react/create-art-component'

type OrreryProps = ArtProps<OrrerySettings>

const Orrery: (props: OrreryProps) => ReactElement = createArtComponent(orrery)

export { Orrery }

export type { OrreryProps }
