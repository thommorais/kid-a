'use client'

import * as RadixSlider from '@radix-ui/react-slider'
import { part } from './lib/part'
import type { Styled } from './styled'

const Root: Styled<typeof RadixSlider.Root> = part(RadixSlider.Root, 'slider')
const Track: Styled<typeof RadixSlider.Track> = part(RadixSlider.Track, 'slider-track')
const Range: Styled<typeof RadixSlider.Range> = part(RadixSlider.Range, 'slider-range')

/** Render one thumb per value. */
const Thumb: Styled<typeof RadixSlider.Thumb> = part(RadixSlider.Thumb, 'slider-thumb')

export { Root, Track, Range, Thumb }
