import { describe, expect, it } from 'vitest'
import { keyLabel, parseHotkey, physicalKey, spokenKey } from './hotkey'

describe('parseHotkey', () => {
	it('splits a chord on plus signs and puts modifiers in a fixed order', () => {
		expect(parseHotkey('shift+mod+k')).toEqual([['shift', 'mod', 'k']])
		expect(parseHotkey('alt+ctrl+p')).toEqual([['ctrl', 'alt', 'p']])
	})

	it('splits a sequence on spaces', () => {
		expect(parseHotkey('g  i')).toEqual([['g'], ['i']])
	})

	it('reads common aliases', () => {
		expect(parseHotkey('cmd+option+esc')).toEqual([['alt', 'meta', 'escape']])
		expect(parseHotkey('control+return')).toEqual([['ctrl', 'enter']])
	})

	it('keeps a plus sign that is the key itself', () => {
		expect(parseHotkey('mod++')).toEqual([['mod', '+']])
	})
})

describe('keyLabel', () => {
	it('uses symbols on Apple platforms', () => {
		expect(keyLabel('mod', true)).toBe('⌘')
		expect(keyLabel('shift', true)).toBe('⇧')
	})

	it('uses names elsewhere', () => {
		expect(keyLabel('mod', false)).toBe('Ctrl')
		expect(keyLabel('meta', false)).toBe('Win')
	})

	it('capitalizes other keys', () => {
		expect(keyLabel('k', true)).toBe('K')
		expect(keyLabel('f1', false)).toBe('F1')
		expect(keyLabel('pageup', false)).toBe('PgUp')
	})
})

describe('spokenKey', () => {
	it('gives a name a screen reader can say', () => {
		expect(spokenKey('mod', true)).toBe('Command')
		expect(spokenKey('mod', false)).toBe('Control')
		expect(spokenKey('alt', true)).toBe('Option')
		expect(spokenKey('alt', false)).toBe('Alt')
		expect(spokenKey('arrowup', true)).toBe('Up arrow')
	})

	it('falls back to the label', () => {
		expect(spokenKey('k', true)).toBe('K')
	})
})

describe('physicalKey', () => {
	const press = (key: string, code = '') => new KeyboardEvent('keydown', { key, code })

	it('names modifiers the way chords do', () => {
		expect(physicalKey(press('Meta'))).toBe('meta')
		expect(physicalKey(press('Control'))).toBe('ctrl')
		expect(physicalKey(press('AltGraph'))).toBe('alt')
	})

	it('reads letters and digits from the key position, not the layout', () => {
		expect(physicalKey(press('å', 'KeyA'))).toBe('a')
		expect(physicalKey(press('!', 'Digit1'))).toBe('1')
	})

	it('names the space bar', () => {
		expect(physicalKey(press(' ', 'Space'))).toBe('space')
	})
})
