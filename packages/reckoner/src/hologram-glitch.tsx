import type { ReactElement } from 'react'
import type { ArtProps } from './domain/art'
import { hologramGlitch, type HologramGlitchSettings } from './domain/arts/hologram-glitch'
import { createArtComponent } from './react/create-art-component'

type HologramGlitchProps = ArtProps<HologramGlitchSettings>

const HologramGlitch: (props: HologramGlitchProps) => ReactElement = createArtComponent(hologramGlitch)

export { HologramGlitch }

export type { HologramGlitchProps }
