import { createEffect, createSignal, onSettled, type Accessor } from 'solid-js'
import { makeEventListener } from './event-listener.js'
import { createPresence } from './presence.js'
import { placeFloating, type Align, type FloatingPlacement, type Side } from './floating.js'

type AnchoredOptions = {
	side?: Side
	align?: Align
	sideOffset?: number
	alignOffset?: number
	avoidCollisions?: boolean
	collisionPadding?: number
}

type AnchoredInput = {
	open: Accessor<boolean>
	anchor: Accessor<HTMLElement | undefined>
	options: Accessor<AnchoredOptions>
	onOpened?: (element: HTMLElement) => void
	onDismiss: () => void
}

type Anchored = {
	ref: (element: HTMLElement) => void
	state: Accessor<'open' | 'closed'>
	exiting: Accessor<boolean>
	placement: Accessor<FloatingPlacement>
	style: Accessor<Record<string, string>>
}

const createAnchored = (input: AnchoredInput): Anchored => {
	let element: HTMLElement | undefined
	const [placement, setPlacement] = createSignal<FloatingPlacement>({
		top: 0,
		left: 0,
		side: 'bottom',
		align: 'center',
	})
	const [anchorWidth, setAnchorWidth] = createSignal(0)

	const position = (anchor: HTMLElement | undefined, options: AnchoredOptions) => {
		if (!anchor || !element) return
		const rect = anchor.getBoundingClientRect()
		const size = element.getBoundingClientRect()
		setAnchorWidth(rect.width)
		setPlacement(
			placeFloating({
				anchor: rect,
				floating: { width: size.width, height: size.height },
				viewport: { width: window.innerWidth, height: window.innerHeight },
				side: options.side ?? 'bottom',
				align: options.align ?? 'center',
				sideOffset: options.sideOffset,
				alignOffset: options.alignOffset,
				avoidCollisions: options.avoidCollisions,
				collisionPadding: options.collisionPadding,
			}),
		)
	}

	const presence = createPresence({ open: input.open, element: () => element, returnFocus: input.anchor })

	createEffect(
		() => ({ open: input.open(), present: presence.present(), anchor: input.anchor(), options: input.options() }),
		state => {
			if (!element?.isConnected) return
			if (state.open) {
				if (!element.matches(':popover-open')) element.showPopover()
				position(state.anchor, state.options)
				input.onOpened?.(element)
			} else if (!state.present && element.matches(':popover-open')) element.hidePopover()
		},
	)

	onSettled(() => {
		const reposition = () => {
			if (element?.matches(':popover-open')) position(input.anchor(), input.options())
		}
		const stops = [
			makeEventListener(element, 'toggle', event => {
				if ((event as ToggleEvent).newState !== 'closed' || !input.open()) return
				const active = document.activeElement
				const restore = active === document.body || element?.contains(active)
				input.onDismiss()
				if (restore) input.anchor()?.focus()
			}),
			makeEventListener(window, 'resize', reposition),
			makeEventListener(document, 'scroll', reposition, { capture: true }),
		]
		return () => {
			for (const stop of stops) stop()
		}
	})

	return {
		ref: next => {
			element = next
		},
		state: presence.state,
		exiting: presence.exiting,
		placement,
		style: () => ({
			position: 'fixed',
			margin: '0',
			inset: 'auto',
			top: `${placement().top}px`,
			left: `${placement().left}px`,
			'--anchor-width': `${anchorWidth()}px`,
		}),
	}
}

export { createAnchored }
export type { Anchored, AnchoredInput, AnchoredOptions }
