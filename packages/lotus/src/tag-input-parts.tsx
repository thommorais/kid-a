'use client'

import * as Nude from '@journ/nude/tag-input-parts'
import type { ComponentPropsWithRef } from 'react'
import { Chip } from './chip'
import { composerInput, composerRoot } from './composer'
import { cn } from './lib/cn'

const { useTagInput } = Nude
const components = { Tag: Chip.Tag }

type RootProps = Nude.RootProps

/** Tags are trimmed, unique (ignoring case) and never empty. */
const Root = ({ className, ...props }: RootProps) => (
	<Nude.Root {...props} className={composerRoot(cn('flex-wrap rounded-3xl', className))} />
)

type TagProps = Omit<ComponentPropsWithRef<typeof Chip.Tag>, 'children' | 'onRemove'> & { value: string }

const Tag = (props: TagProps) => <Nude.Tag {...(props as Nude.TagProps)} components={components} />

/** One `Tag` per value. Use `useTagInput` and `Tag` yourself for a custom list. */
const Tags = () => <Nude.Tags components={components} />

const Field = ({ className, ...props }: ComponentPropsWithRef<typeof Nude.Field>) => (
	<Nude.Field {...props} className={composerInput(cn('min-w-24', className))} />
)

export { Root, Tag, Tags, Field, useTagInput }
export type { RootProps }
