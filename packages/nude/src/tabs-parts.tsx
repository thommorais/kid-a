'use client'

import type { Orientation } from '@journ/fitter-happier/roving'
import { createRequiredContext } from '@journ/lift/required-context'
import { useControllableState } from '@journ/lift/use-controllable-state'
import { useId, useRef, type ComponentPropsWithRef, type JSX, type ReactNode } from 'react'
import { useMergedRef } from './lib/merge-refs'
import { usePresence } from './lib/presence'
import { RovingGroup, type GroupProps } from './lib/roving-group'
import { Slot } from './lib/slot'

type RootProps = Omit<GroupProps, 'loop'> & {
	value?: string
	defaultValue?: string
	onValueChange?: (value: string) => void
	activationMode?: 'automatic' | 'manual'
}
type ListProps = ComponentPropsWithRef<'div'> & { asChild?: boolean; loop?: boolean }
type TriggerProps = ComponentPropsWithRef<'button'> & { asChild?: boolean; value: string }
type ContentProps = ComponentPropsWithRef<'div'> & { asChild?: boolean; value: string; forceMount?: boolean }

const [TabsContext, useTabs] = createRequiredContext<{
	id: string
	value: string | null
	select: (value: string) => void
	orientation: Orientation
	dir: 'ltr' | 'rtl'
	automatic: boolean
}>('Tabs.Root')

const Root = ({
	asChild,
	value,
	defaultValue,
	onValueChange,
	orientation = 'horizontal',
	dir = 'ltr',
	activationMode = 'automatic',
	...props
}: RootProps): JSX.Element => {
	const Component = asChild ? Slot : 'div'
	const id = useId()
	const [selected, select] = useControllableState(value, defaultValue ?? null, onValueChange)
	return (
		<TabsContext value={{ id, value: selected, select, orientation, dir, automatic: activationMode === 'automatic' }}>
			<Component data-slot='tabs' dir={dir} data-orientation={orientation} {...props} />
		</TabsContext>
	)
}

const List = (props: ListProps): JSX.Element => {
	const { orientation, dir } = useTabs()
	return (
		<RovingGroup
			mode='tabs'
			role='tablist'
			data-slot='tabs-list'
			aria-orientation={orientation}
			{...props}
			dir={dir}
			orientation={orientation}
		/>
	)
}

const useTab = (value: string) => {
	const tabs = useTabs()
	const key = encodeURIComponent(value)
	return {
		...tabs,
		active: value === tabs.value,
		triggerId: `${tabs.id}-trigger-${key}`,
		panelId: `${tabs.id}-content-${key}`,
	}
}

const Trigger = ({
	asChild,
	value,
	disabled,
	onMouseDown,
	onClick,
	onKeyDown,
	onFocus,
	...props
}: TriggerProps): JSX.Element => {
	const Component = asChild ? Slot : 'button'
	const tab = useTab(value)
	const activate = () => {
		if (!disabled && !tab.active) tab.select(value)
	}
	return (
		<Component
			data-slot='tabs-trigger'
			type='button'
			role='tab'
			data-roving-item=''
			id={tab.triggerId}
			aria-controls={tab.panelId}
			aria-selected={tab.active}
			data-state={tab.active ? 'active' : 'inactive'}
			data-orientation={tab.orientation}
			disabled={disabled}
			data-disabled={disabled ? '' : undefined}
			tabIndex={tab.active && !disabled ? 0 : -1}
			onMouseDown={event => {
				onMouseDown?.(event)
				if (event.defaultPrevented) return
				if (disabled || event.button !== 0 || event.ctrlKey) {
					event.preventDefault()
					return
				}
				const target = event.currentTarget
				if (tab.automatic && target.ownerDocument.activeElement !== target) target.focus()
				else activate()
			}}
			onClick={event => {
				onClick?.(event)
				if (!event.defaultPrevented && event.detail === 0 && !event.ctrlKey) activate()
			}}
			onFocus={event => {
				onFocus?.(event)
				if (!event.defaultPrevented && tab.automatic) activate()
			}}
			onKeyDown={event => {
				onKeyDown?.(event)
				if (event.defaultPrevented || (event.key !== 'Enter' && event.key !== ' ')) return
				event.preventDefault()
				activate()
			}}
			{...props}
		/>
	)
}

const Content = ({ asChild, value, forceMount, ref, children, ...props }: ContentProps): ReactNode => {
	const Component = asChild ? Slot : 'div'
	const tab = useTab(value)
	const node = useRef<HTMLDivElement>(null)
	const mergedRef = useMergedRef(node, ref)
	const { present } = usePresence(tab.active, node)
	const mounted = forceMount || present
	if (!mounted && asChild) return null
	return (
		<Component
			ref={mergedRef}
			data-slot='tabs-content'
			role='tabpanel'
			tabIndex={0}
			id={tab.panelId}
			aria-labelledby={tab.triggerId}
			hidden={!mounted}
			data-state={tab.active ? 'active' : 'inactive'}
			data-orientation={tab.orientation}
			{...props}
		>
			{mounted ? children : null}
		</Component>
	)
}

export { Root, List, Trigger, Content }
