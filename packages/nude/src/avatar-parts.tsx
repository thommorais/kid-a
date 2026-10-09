'use client'

import * as RadixAvatar from '@radix-ui/react-avatar'
import type { ComponentPropsWithRef, JSX } from 'react'
import { part } from './lib/part'
import type { Styled } from './styled'

const Root: Styled<typeof RadixAvatar.Root> = part(RadixAvatar.Root, 'avatar')
const Fallback: Styled<typeof RadixAvatar.Fallback> = part(RadixAvatar.Fallback, 'avatar-fallback')

const Image = ({ alt, ...props }: ComponentPropsWithRef<typeof RadixAvatar.Image> & { alt: string }): JSX.Element => (
	<RadixAvatar.Image data-slot='avatar-image' alt={alt} {...props} />
)

const Group: Styled<'div'> = part('div', 'avatar-group', { role: 'group' })

export { Root, Image, Fallback, Group }
