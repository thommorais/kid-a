'use client'

import * as RadixAvatar from '@radix-ui/react-avatar'
import type { ComponentPropsWithRef } from 'react'
import { part } from './lib/part'

const Root = part(RadixAvatar.Root, 'avatar')
const Fallback = part(RadixAvatar.Fallback, 'avatar-fallback')

const Image = ({ alt, ...props }: ComponentPropsWithRef<typeof RadixAvatar.Image> & { alt: string }) => (
	<RadixAvatar.Image data-slot='avatar-image' alt={alt} {...props} />
)

export { Root, Image, Fallback }
