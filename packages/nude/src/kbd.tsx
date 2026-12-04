import { Group, Root, Separator } from './kbd-parts'

const Kbd: {
	Root: typeof Root
	Group: typeof Group
	Separator: typeof Separator
} = { Root, Group, Separator }

export { Kbd }
export { keyLabel, parseHotkey, spokenKey } from './lib/hotkey'
export { useHeldKeys, useIsApple } from './lib/held-keys'
export type { GroupProps as KbdGroupProps, RootProps as KbdProps } from './kbd-parts'
