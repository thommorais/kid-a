'use client'

import * as Nude from '@journ/nude/quantity-input-parts'
import { Minus, Plus } from 'lucide-react'
import type { JSX } from 'react'
import { composerInput, composerRoot } from './composer'
import type { IconButtonProps } from './icon-button'
import { cn } from './lib/cn'
import { stepButton } from './step-button'
import type { Styled } from '@journ/nude/styled'

type RootProps = Nude.RootProps

const Root = ({ className, ...props }: RootProps): JSX.Element => (
	<Nude.Root {...props} className={composerRoot(className)} />
)

const Decrement = ({ tone, size, className, children, ...props }: IconButtonProps): JSX.Element => (
	<Nude.Decrement {...props} {...stepButton(Minus, { tone, size, className, children })} />
)

const Increment = ({ tone, size, className, children, ...props }: IconButtonProps): JSX.Element => (
	<Nude.Increment {...props} {...stepButton(Plus, { tone, size, className, children })} />
)

const Field: Styled<typeof Nude.Field> = ({ className, ...props }) => (
	<Nude.Field {...props} className={composerInput(cn('text-center font-mono tabular-nums', className))} />
)

export { Decrement, Field, Increment, Root }
export type { RootProps }
