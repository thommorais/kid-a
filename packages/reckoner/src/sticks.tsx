import type { ReactElement } from 'react'
import type { ArtProps } from './domain/art'
import { sticks, type SticksSettings } from './domain/arts/sticks'
import { createArtComponent } from './react/create-art-component'

type SticksProps = ArtProps<SticksSettings>

const Sticks: (props: SticksProps) => ReactElement = createArtComponent(sticks)

export { Sticks }

export type { SticksProps }
