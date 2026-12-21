import type { JSX } from '@solidjs/web'
import { createEffect, createSignal, createUniqueId, onCleanup } from 'solid-js'

export const Preview = (props: { label: string; children: JSX.Element; class?: string }): JSX.Element => {
	const id = createUniqueId()
	const [open, setOpen] = createSignal(false)
	let timer: ReturnType<typeof setTimeout> | undefined
	let button: HTMLButtonElement | undefined
	let container: HTMLSpanElement | undefined
	const show = () => {
		clearTimeout(timer)
		setOpen(true)
	}
	const close = () => {
		clearTimeout(timer)
		setOpen(false)
	}
	const outside = (event: Event) => {
		if (!container?.contains(event.target as Node)) close()
	}
	const escape = (event: KeyboardEvent) => {
		if (event.key === 'Escape' && open()) {
			if (container?.contains(document.activeElement)) button?.focus()
			close()
		}
	}
	onCleanup(() => clearTimeout(timer))
	createEffect(open, visible => {
		if (!visible) return
		document.addEventListener('pointerdown', outside)
		document.addEventListener('keydown', escape)
		return () => {
			document.removeEventListener('pointerdown', outside)
			document.removeEventListener('keydown', escape)
		}
	})
	return (
		<span
			ref={element => {
				container = element
			}}
			data-slot='ok-preview'
			class={props.class}
			onPointerEnter={event => {
				if (event.pointerType === 'mouse') show()
			}}
			onPointerLeave={() => {
				timer = setTimeout(() => {
					if (!container?.contains(document.activeElement)) close()
				}, 150)
			}}
			onFocusOut={event => {
				if (!container?.contains(event.relatedTarget as Node | null)) close()
			}}
		>
			<button
				type='button'
				ref={el => {
					button = el
				}}
				class='ok-chip'
				aria-expanded={open() ? 'true' : 'false'}
				aria-controls={id}
				onClick={() => (open() ? close() : show())}
			>
				{props.label}
			</button>
			<span id={id} class='ok-preview-card' hidden={!open()}>
				{props.children}
			</span>
		</span>
	)
}
