import { clamp } from '@journ/fitter-happier/clamp'

const ratioOf = (value: number, max: number): number => (max > 0 ? clamp(value / max, 0, 1) : 0)

const toPercent = (ratio: number): string => `${Math.round(ratio * 10_000) / 100}%`

export { ratioOf, toPercent }
