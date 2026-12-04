'use client'

import { createContext, Fragment, use, type ComponentPropsWithRef, type JSX, type ReactNode } from 'react'
import { useHeldKeys, useIsApple } from './lib/held-keys'
import { keyLabel, parseHotkey, spokenKey } from './lib/hotkey'
import { part } from './lib/part'
import { visuallyHidden } from './lib/visually-hidden'
import type { Styled } from './styled'

const KbdGroupContext = createContext<{ listen: boolean } | null>(null)

const resolveKey = (key: string, apple: boolean): string => (key === 'mod' ? (apple ? 'meta' : 'ctrl') : key)

const KeyName = ({ keys, apple }: { keys: string[]; apple: boolean }): ReactNode => {
	const visible = keys.map(key => keyLabel(key, apple))
	const spoken = keys.map(key => spokenKey(key, apple)).join(' ')
	const label = apple ? visible.join('') : visible.join('+')
	if (label === spoken) return label

	return (
		<>
			<span aria-hidden>{label}</span>
			<span style={visuallyHidden}>{spoken}</span>
		</>
	)
}

/** The chord this key stands for: from `keys`, or from plain text children such as `Ctrl K`. */
const ownChord = (keys: string | undefined, children: ReactNode): string[] | null => {
	if (keys) return parseHotkey(keys)[0] ?? null
	if (typeof children === 'string' && children.trim())
		return parseHotkey(children.trim().replace(/\s+/g, '+'))[0] ?? null
	return null
}

type RootProps = ComponentPropsWithRef<'kbd'> & {
	/** A chord such as `mod+k`. Printed for the platform, with a spoken copy for screen readers. */
	keys?: string
	/** Sets `data-pressed` while the user holds the chord. Inherits from `Kbd.Group`. */
	listen?: boolean
}

const Root = ({ keys, listen, children, ...props }: RootProps): JSX.Element => {
	const group = use(KbdGroupContext)
	const listening = listen ?? group?.listen ?? false
	const apple = useIsApple()
	const held = useHeldKeys(listening)
	const chord = ownChord(keys, children)
	const pressed =
		listening && chord !== null && chord.length > 0 && chord.every(key => held.has(resolveKey(key, apple)))

	return (
		<kbd data-slot='kbd' data-pressed={pressed ? '' : undefined} {...props}>
			{keys && chord ? <KeyName keys={chord} apple={apple} /> : children}
		</kbd>
	)
}

const Separator: Styled<'span'> = part('span', 'kbd-separator')

type GroupProps = ComponentPropsWithRef<'kbd'> & {
	/** A sequence such as `mod+k g`. Renders one key per part and a separator between chords. */
	keys?: string
	listen?: boolean
	/** Shown between chords of `keys`. */
	separator?: ReactNode
}

const Group = ({ keys, listen = false, separator = 'then', children, ...props }: GroupProps): JSX.Element => {
	const chords = keys ? parseHotkey(keys) : null

	return (
		<KbdGroupContext value={{ listen }}>
			<kbd data-slot='kbd-group' {...props}>
				{chords
					? chords.map((chord, index) => (
							<Fragment key={index}>
								{index > 0 && <Separator>{separator}</Separator>}
								{chord.map((key, keyIndex) => (
									<Root key={keyIndex} keys={key} />
								))}
							</Fragment>
						))
					: children}
			</kbd>
		</KbdGroupContext>
	)
}

export { Root, Group, Separator }
export type { GroupProps, RootProps }
