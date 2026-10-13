'use client'

import { clamp } from '@journ/fitter-happier/clamp'
import { createRequiredContext } from '@journ/lift/required-context'
import type { ComponentPropsWithRef, JSX } from 'react'
import { ratioOf, toPercent } from './lib/ratio'

type WaveformContextValue = { ratios: readonly number[]; played: number }

const [WaveformContext, useWaveform] = createRequiredContext<WaveformContextValue>('Waveform.Root')

const loudest = (peaks: readonly number[]): number => peaks.reduce((max, peak) => Math.max(max, peak), 0)

type RootProps = ComponentPropsWithRef<'div'> & {
	peaks: readonly number[]
	max?: number
	progress?: number
}

const Root = ({ peaks, max, progress = 0, ...props }: RootProps): JSX.Element => {
	const scale = max ?? loudest(peaks)
	const ratios = peaks.map(peak => ratioOf(peak, scale))
	const played = Math.round(clamp(progress, 0, 1) * peaks.length)

	return (
		<WaveformContext value={{ ratios, played }}>
			<div data-slot='waveform' role='img' {...props} />
		</WaveformContext>
	)
}

type BarProps = ComponentPropsWithRef<'span'> & { index: number }

const Bar = ({ index, style, ...props }: BarProps): JSX.Element => {
	const { ratios, played } = useWaveform()

	return (
		<span
			data-slot='waveform-bar'
			data-played={index < played || undefined}
			{...props}
			style={{ ...style, blockSize: toPercent(ratios[index] ?? 0) }}
		/>
	)
}

export { Bar, Root }
export type { BarProps, RootProps }
