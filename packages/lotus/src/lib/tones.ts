import { canvas, neutral, neutralFill, surface } from './theme'

type Fill = 'neutral' | 'coral' | 'yellow' | 'indigo' | 'mint' | 'sky'
type SolidTone = Fill
type SurfaceTone = 'surface' | 'coral' | 'yellow' | 'indigo' | 'mint' | 'sky'

/** Fill colors, the single source for every tone map in the package. */
const fills: Record<Fill, string> = {
	/** Inverts with the theme: a dark fill in light mode, a light fill in dark mode. */
	neutral: neutralFill,
	coral: 'bg-journ-coral',
	yellow: 'bg-journ-yellow',
	indigo: 'bg-journ-indigo',
	mint: 'bg-journ-mint',
	sky: 'bg-journ-sky',
}

const onFill = 'text-journ-ink'

/** Fill plus readable text. */
const solidTones: Record<SolidTone, string> = {
	neutral,
	coral: `${fills.coral} ${onFill}`,
	yellow: `${fills.yellow} ${onFill}`,
	indigo: `${fills.indigo} ${onFill}`,
	mint: `${fills.mint} ${onFill}`,
	sky: `${fills.sky} ${onFill}`,
}

/** The dark canvas color with light text, the inverse of the solid tones. */
const inkTone = 'bg-journ-ink text-journ-paper'

/** The page background and its readable text. Follows the theme. */
const canvasTone: string = canvas

/** Surface tones shared by every block that paints its own background. */
const surfaceTones: Record<SurfaceTone, string> = {
	surface,
	coral: solidTones.coral,
	yellow: solidTones.yellow,
	indigo: solidTones.indigo,
	mint: solidTones.mint,
	sky: solidTones.sky,
}

export { canvasTone, fills, inkTone, solidTones, surfaceTones }
export type { Fill, SolidTone, SurfaceTone }
