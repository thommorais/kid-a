type Icon = {
	id: string
	svg: string
}

const ICON_NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/

const isIconName = (value: string): boolean => ICON_NAME.test(value)

const iconId = (prefix: string, name: string): string => `${prefix}:${name}`

export { iconId, isIconName }
export type { Icon }
