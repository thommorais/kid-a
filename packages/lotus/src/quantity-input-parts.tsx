'use client'

import * as Nude from '@journ/nude/quantity-input-parts'
import { Minus, Plus } from 'lucide-react'
import type { ComponentPropsWithRef } from 'react'
import { composerInput, composerRoot } from './composer'
import type { IconButtonProps } from './icon-button'
import { cn } from './lib/cn'
import { stepButton } from './step-button'

type RootProps = Nude.RootProps

/** A number with minus and plus. Typing is free until blur or Enter, then it snaps to the bounds. */
const Root = ({ className, ...props }: RootProps) => <Nude.Root {...props} className={composerRoot(className)} />

const Decrement = ({ tone, size, className, children, ...props }: IconButtonProps) => (
	<Nude.Decrement {...props} {...stepButton(Minus, { tone, size, className, children })} />
)

const Increment = ({ tone, size, className, children, ...props }: IconButtonProps) => (
	<Nude.Increment {...props} {...stepButton(Plus, { tone, size, className, children })} />
)

const Field = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Field>) => (
	<Nude.Field {...props} className={composerInput(cn('text-center tabular-nums', className))} />
)

export { Root, Decrement, Field, Increment }
export type { RootProps }
