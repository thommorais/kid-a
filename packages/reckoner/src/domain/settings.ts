import { clamp } from '@journ/fitter-happier/clamp'
import type { Appearance } from './shader'

type Grid = readonly [columns: number, rows: number]

const toneOf = (appearance: Appearance): number => (appearance === 'dark' ? 1 : 0)

const unit = (value: number): number => clamp(value, 0, 1)

const atLeast = (value: number, min: number): number => clamp(value, min)

const countOf = (value: number, min = 1): number => Math.max(min, Math.round(value))

const gridOf = (columns: number, rows: number): Grid => [countOf(columns), countOf(rows)]

const cellsOf = ([columns, rows]: Grid): number => columns * rows

export { atLeast, cellsOf, countOf, gridOf, toneOf, unit }

export type { Grid }
