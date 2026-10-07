'use client'

import * as RadixNav from '@radix-ui/react-navigation-menu'
import type { ComponentPropsWithRef, JSX } from 'react'
import { part } from './lib/part'
import type { Styled } from './styled'

type RootProps = ComponentPropsWithRef<typeof RadixNav.Root> & {
	classNames?: { viewportPosition?: string; viewport?: string }
}

/** Includes the viewport, the panel that Content opens into. */
const Root = ({ classNames, children, ...props }: RootProps): JSX.Element => (
	<RadixNav.Root data-slot='navigation-menu' {...props}>
		{children}
		<div data-slot='navigation-menu-viewport-position' className={classNames?.viewportPosition}>
			<RadixNav.Viewport data-slot='navigation-menu-viewport' className={classNames?.viewport} />
		</div>
	</RadixNav.Root>
)

const List: Styled<typeof RadixNav.List> = part(RadixNav.List, 'navigation-menu-list')
const Item: typeof RadixNav.Item = RadixNav.Item
const Trigger: Styled<typeof RadixNav.Trigger> = part(RadixNav.Trigger, 'navigation-menu-trigger')
const Content: Styled<typeof RadixNav.Content> = part(RadixNav.Content, 'navigation-menu-content')
const Link: Styled<typeof RadixNav.Link> = part(RadixNav.Link, 'navigation-menu-link')

export { Root, List, Item, Trigger, Content, Link }
