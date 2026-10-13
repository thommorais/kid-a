'use client'

import { createRequiredContext } from '@journ/lift/required-context'
import type { ComponentPropsWithRef, JSX } from 'react'
import { part } from './lib/part'
import { ratioOf, toPercent } from './lib/ratio'
import type { Styled } from './styled'

const [MaxContext, useMax] = createRequiredContext<number>('BarChart.Root')
const [RatioContext, useRatio] = createRequiredContext<number>('BarChart.Item')

type RootProps = ComponentPropsWithRef<'ol'> & { max: number }

const Root = ({ max, ...props }: RootProps): JSX.Element => (
	<MaxContext value={max}>
		<ol data-slot='bar-chart' {...props} />
	</MaxContext>
)

type ItemProps = ComponentPropsWithRef<'li'> & { value: number }

const Item = ({ value, ...props }: ItemProps): JSX.Element => (
	<RatioContext value={ratioOf(value, useMax())}>
		<li data-slot='bar-chart-item' {...props} />
	</RatioContext>
)

const Bar: Styled<'span'> = ({ style, ...props }) => (
	<span data-slot='bar-chart-bar' aria-hidden {...props} style={{ ...style, blockSize: toPercent(useRatio()) }} />
)

const Value: Styled<'span'> = part('span', 'bar-chart-value')
const Label: Styled<'span'> = part('span', 'bar-chart-label')

export { Bar, Item, Label, Root, Value }
export type { ItemProps, RootProps }
