'use client'

import * as RadixSlider from '@radix-ui/react-slider'
import { part } from './lib/part'

const Root = part(RadixSlider.Root, 'slider')
const Track = part(RadixSlider.Track, 'slider-track')
const Range = part(RadixSlider.Range, 'slider-range')

/** Render one thumb per value. */
const Thumb = part(RadixSlider.Thumb, 'slider-thumb')

export { Root, Track, Range, Thumb }
