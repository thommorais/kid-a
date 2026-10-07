'use client'

import * as Nude from '@journ/nude/tag-input-parts'
import type { ComponentPropsWithRef, JSX } from 'react'
import { Chip } from './chip'
import { composerInput, composerRoot } from './composer'
import { cn } from './lib/cn'
import type { Styled } from '@journ/nude/styled'

const useTagInput: typeof Nude.useTagInput = Nude.useTagInput
const components = { Tag: Chip.Tag }

type RootProps = Nude.RootProps

const Root = ({ className, ...props }: RootProps): JSX.Element => (
	<Nude.Root {...props} className={composerRoot(cn('flex-wrap rounded-3xl', className))} />
)

type TagProps = Omit<ComponentPropsWithRef<typeof Chip.Tag>, 'children' | 'onRemove'> & { value: string }

const Tag = (props: TagProps): JSX.Element => <Nude.Tag {...(props as Nude.TagProps)} components={components} />

const Tags = (): JSX.Element => <Nude.Tags components={components} />

const Field: Styled<typeof Nude.Field> = ({ className, ...props }) => (
	<Nude.Field {...props} className={composerInput(cn('min-w-24', className))} />
)

export { Field, Root, Tag, Tags, useTagInput }
export type { RootProps }
