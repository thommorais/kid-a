const modifierOrder = ['ctrl', 'alt', 'shift', 'mod', 'meta']

const appleKeys: Record<string, string> = {
	mod: '⌘',
	meta: '⌘',
	ctrl: '⌃',
	alt: '⌥',
	shift: '⇧',
	enter: '↵',
	backspace: '⌫',
	escape: 'esc',
	arrowup: '↑',
	arrowdown: '↓',
	arrowleft: '←',
	arrowright: '→',
}

const otherKeys: Record<string, string> = {
	mod: 'Ctrl',
	meta: 'Win',
	ctrl: 'Ctrl',
	alt: 'Alt',
	shift: 'Shift',
	enter: 'Enter',
	backspace: 'Backspace',
	escape: 'Esc',
	arrowup: '↑',
	arrowdown: '↓',
	arrowleft: '←',
	arrowright: '→',
}

const sharedKeys: Record<string, string> = {
	space: 'Space',
	tab: 'Tab',
	delete: 'Del',
	home: 'Home',
	end: 'End',
	pageup: 'PgUp',
	pagedown: 'PgDn',
}

const spokenKeys: Record<string, string> = {
	mod: 'Command',
	meta: 'Command',
	ctrl: 'Control',
	alt: 'Option',
	shift: 'Shift',
	enter: 'Enter',
	backspace: 'Delete',
	escape: 'Escape',
	arrowup: 'Up arrow',
	arrowdown: 'Down arrow',
	arrowleft: 'Left arrow',
	arrowright: 'Right arrow',
}

const otherSpokenKeys: Record<string, string> = {
	mod: 'Control',
	meta: 'Windows',
	alt: 'Alt',
	backspace: 'Backspace',
}

const aliases: Record<string, string> = {
	cmd: 'meta',
	command: 'meta',
	control: 'ctrl',
	option: 'alt',
	opt: 'alt',
	return: 'enter',
	esc: 'escape',
	up: 'arrowup',
	down: 'arrowdown',
	left: 'arrowleft',
	right: 'arrowright',
}

const modifierNames: Record<string, string> = {
	Meta: 'meta',
	OS: 'meta',
	Control: 'ctrl',
	Alt: 'alt',
	AltGraph: 'alt',
	Shift: 'shift',
}

const normalizeKey = (token: string): string => {
	const key = token.trim().toLowerCase()
	return aliases[key] ?? key
}

const sortModifiers = (keys: string[]): string[] => {
	const modifiers = keys.slice(0, -1).sort((a, b) => modifierOrder.indexOf(a) - modifierOrder.indexOf(b))
	return [...modifiers, keys.at(-1) ?? '']
}

/**
 * Reads a hotkey such as `mod+shift+k` or a sequence such as `g i`.
 * Returns one array per chord, modifiers first. `mod` is Command on Apple platforms and Control elsewhere.
 */
const parseHotkey = (hotkey: string): string[][] =>
	hotkey
		.trim()
		.split(/\s+/)
		.filter(Boolean)
		.map(chord =>
			sortModifiers(
				chord
					.split(/\+(?!$)/)
					.map(normalizeKey)
					.filter(Boolean),
			),
		)

const capitalize = (key: string): string => key.charAt(0).toUpperCase() + key.slice(1)

/** The text printed on a key: a symbol on Apple platforms, a short name elsewhere. */
const keyLabel = (key: string, apple: boolean): string =>
	(apple ? appleKeys : otherKeys)[key] ?? sharedKeys[key] ?? capitalize(key)

/** The name a screen reader says for a key. */
const spokenKey = (key: string, apple: boolean): string =>
	(apple ? undefined : otherSpokenKeys[key]) ?? spokenKeys[key] ?? sharedKeys[key] ?? keyLabel(key, apple)

/** The key an event comes from, in chord names. Letters and digits come from the key position, so the keyboard layout does not matter. */
const physicalKey = (event: KeyboardEvent): string => {
	const modifier = modifierNames[event.key]
	if (modifier) return modifier

	const letter = /^Key([A-Z])$/.exec(event.code)
	if (letter?.[1]) return letter[1].toLowerCase()

	const digit = /^(?:Digit|Numpad)([0-9])$/.exec(event.code)
	if (digit?.[1]) return digit[1]

	return event.key === ' ' ? 'space' : event.key.toLowerCase()
}

const isApplePlatform = (): boolean =>
	typeof navigator === 'undefined' || /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent)

export { isApplePlatform, keyLabel, modifierNames, parseHotkey, physicalKey, spokenKey }
