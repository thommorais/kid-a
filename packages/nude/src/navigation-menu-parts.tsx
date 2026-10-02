'use client'

import * as RadixNav from '@radix-ui/react-navigation-menu'
import type { ComponentPropsWithRef } from 'react'
import { part } from './lib/part'

type RootProps = ComponentPropsWithRef<typeof RadixNav.Root> & {
	classNames?: { viewportPosition?: string; viewport?: string }
}

/** Includes the viewport, the panel that Content opens into. */
const Root = ({ classNames, children, ...props }: RootProps) => (
	<RadixNav.Root data-slot='navigation-menu' {...props}>
		{children}
		<div data-slot='navigation-menu-viewport-position' className={classNames?.viewportPosition}>
			<RadixNav.Viewport data-slot='navigation-menu-viewport' className={classNames?.viewport} />
		</div>
	</RadixNav.Root>
)

const List = part(RadixNav.List, 'navigation-menu-list')
const Item = RadixNav.Item
const Trigger = part(RadixNav.Trigger, 'navigation-menu-trigger')
const Content = part(RadixNav.Content, 'navigation-menu-content')
const Link = part(RadixNav.Link, 'navigation-menu-link')

export { Root, List, Item, Trigger, Content, Link }
