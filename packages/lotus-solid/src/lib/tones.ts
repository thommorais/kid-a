import { canvas, neutral, neutralFill, surface } from './theme.js'

type Fill = 'neutral' | 'coral' | 'yellow' | 'indigo' | 'mint' | 'sky'
type SolidTone = Fill
type SurfaceTone = 'surface' | 'coral' | 'yellow' | 'indigo' | 'mint' | 'sky'

const fills: Record<Fill, string> = {
	neutral: neutralFill,
	coral: 'bg-journ-coral',
	yellow: 'bg-journ-yellow',
	indigo: 'bg-journ-indigo',
	mint: 'bg-journ-mint',
	sky: 'bg-journ-sky',
}

const onFill = 'text-journ-ink'

const solidTones: Record<SolidTone, string> = {
	neutral,
	coral: `${fills.coral} ${onFill}`,
	yellow: `${fills.yellow} ${onFill}`,
	indigo: `${fills.indigo} ${onFill}`,
	mint: `${fills.mint} ${onFill}`,
	sky: `${fills.sky} ${onFill}`,
}

const inkTone = 'bg-journ-ink text-journ-paper'

const canvasTone: string = canvas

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
