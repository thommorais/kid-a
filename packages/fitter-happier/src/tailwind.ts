type ClassValue = string | number | boolean | undefined | null | Record<string, boolean | undefined> | ClassValue[]

const collect = (value: ClassValue, tokens: string[]): void => {
	if (typeof value === 'string' || typeof value === 'number') {
		tokens.push(String(value))
	} else if (Array.isArray(value)) {
		for (const item of value) collect(item, tokens)
	} else if (value && typeof value === 'object') {
		for (const key of Object.keys(value)) if (value[key]) collect(key, tokens)
	}
}

// Classify the utility families used by Bloom and Lotus. Leave unrelated classes in place.
const groups: [string, RegExp][] = [
	['display', /^(block|inline(-block|-flex|-grid)?|flex|grid|hidden|contents|table|flow-root|list-item)$/],
	['position', /^(static|relative|absolute|fixed|sticky)$/],
	['flex-direction', /^flex-(row|col)(-reverse)?$/],
	['flex-wrap', /^flex-(wrap|wrap-reverse|nowrap)$/],
	['text-align', /^text-(left|center|right|justify|start|end)$/],
	['text-wrap', /^text-(wrap|nowrap|balance|pretty)$/],
	['text-overflow', /^(truncate|text-ellipsis|text-clip)$/],
	['font-size', /^text-(\d*xs|sm|base|lg|\d*xl|\[(?:length:|(?:\d+\.)?\d+[a-z%]|clamp\(|calc\().*\])($|\/)/],
	['font-weight', /^font-(thin|extralight|light|normal|medium|semibold|bold|extrabold|black|\[\d+\])$/],
	['decoration-line', /^(underline|overline|line-through|no-underline)$/],
	['font-style', /^(italic|not-italic)$/],
	['case', /^(uppercase|lowercase|capitalize|normal-case)$/],
	['bg-image', /^bg-(none$|linear-|radial|conic|gradient-|\[(url|image|linear-gradient)\()/],
	['bg-size', /^bg-(cover|auto|contain|size-.*)$/],
	['bg-position', /^bg-(center|left|right|top|bottom|position)(-|$)/],
	['bg-repeat', /^bg-(no-repeat|repeat)(-|$)/],
	['border-collapse', /^border-(collapse|separate)$/],
	['border-style', /^border-(solid|dashed|dotted|double|hidden|none)$/],
	['outline-style', /^outline-(solid|dashed|dotted|double|hidden|none)$/],
	['outline-width', /^outline($|-(\d+|\[\d.*\]))$/],
	['ring-width', /^ring($|-(\d+|\[\d.*\]))$/],
	['shadow-size', /^shadow($|-(none|\d*xs|sm|md|lg|\d*xl|\[.*\]))$/],
	['accessible', /^(sr-only|not-sr-only)$/],
	['numeric-spacing', /^(tabular|proportional)-nums$/],
	['touch', /^touch-(none|auto|manipulation|pan-.+|pinch-zoom)$/],
	['animate', /^animate-(spin|ping|pulse|bounce|none|\[.+\])$/],
	['stroke-width', /^stroke-\d/],
	['decoration-width', /^decoration-(auto|from-font|\d+)$/],
]

const prefixes = [
	/^(p[trblxyse]?|m[trblxyse]?|inset(?:-[xy])?|top|right|bottom|left|start|end|gap(?:-[xy])?|space-[xy])-(?=\d|px$|auto$|full$|[[(])/,
	/^(size|(?:min-|max-)?[hw])-(?=\d|px$|auto$|full$|screen$|[sld]?v[hw]$|min$|max$|fit$|\d*xs$|sm$|md$|lg$|\d*xl$|[[(])/,
	/^(overflow(?:-[xy])?|overscroll(?:-[xy])?|z|aspect|grid-(?:cols|rows)|(?:row|col)-(?:span|start|end))-/,
	/^(place-items|items|justify-items|justify-self|justify|self|flex|basis|grow|shrink|resize)(?:-|$)/,
	/^(text|font|leading|tracking|underline-offset|decoration|whitespace|wrap|list|align|caption)-/,
	/^(bg-clip|bg-origin|bg|from|via|to|fill|stroke|outline-offset|outline|ring-offset|ring|shadow|opacity|scheme)-/,
	/^(origin|translate(?:-[xy])?|rotate|scale(?:-[xy])?|pointer-events|select|cursor|appearance)-/,
	/^(transition|duration|ease|delay)(?:-|$)/,
	/^(rounded(?:-[trblse]{1,2})?)(?:-(?:none|full|\d*xs|sm|md|lg|\d*xl|\[.*\]))?$/,
	/^(max-w)-none$/,
]

const utilityGroup = (name: string): string | undefined => {
	if (name.startsWith('[')) return name.match(/^\[[^:]+(?=:)/)?.[0]
	for (const [group, pattern] of groups) if (pattern.test(name)) return group
	const border = name.match(/^(border(?:-[xytrblse])?)(?:-(.*))?$/)
	if (border) {
		const value = border[2]
		return !value || /^(\d+|\[\d.*\])$/.test(value) ? border[1] : border[1] + '-color'
	}
	for (const pattern of prefixes) {
		const match = pattern.exec(name)
		if (match) return match[1]
	}
	return undefined
}

// A later shorthand replaces earlier longhands. A later longhand still needs the rest of the shorthand.
const overrides = new Map<string, string[]>([
	['size', ['w', 'h']],
	['translate', ['translate-x', 'translate-y']],
	['flex', ['grow', 'shrink', 'basis']],
	['font-size', ['leading']],
	[
		'rounded',
		['rounded-t', 'rounded-b', 'rounded-l', 'rounded-r', 'rounded-tl', 'rounded-tr', 'rounded-bl', 'rounded-br'],
	],
	['inset', ['inset-x', 'inset-y', 'top', 'right', 'bottom', 'left', 'start', 'end']],
	['inset-x', ['right', 'left']],
	['inset-y', ['top', 'bottom']],
])
for (const group of ['gap', 'overflow', 'overscroll']) overrides.set(group, [group + '-x', group + '-y'])
for (const group of ['p', 'm', 'border', 'border-color']) {
	const side = (direction: string) =>
		group.startsWith('border') ? group.replace('border', 'border-' + direction) : group + direction
	overrides.set(group, [...'xytrblse'].map(side))
	overrides.set(side('x'), [side('l'), side('r')])
	overrides.set(side('y'), [side('t'), side('b')])
}

const orderSensitive = /^(\[|before$|after$|placeholder$|marker$|\*)/

const splitUtility = (token: string): [string, string] => {
	let depth = 0
	let start = 0
	const modifiers: string[] = []
	for (let i = 0; i < token.length; i++) {
		const char = token[i]
		if (char === '[' || char === '(') depth++
		if (char === ']' || char === ')') depth--
		if (char === ':' && depth === 0) {
			modifiers.push(token.slice(start, i))
			start = i + 1
		}
	}
	if (modifiers.length > 1 && !modifiers.some(modifier => orderSensitive.test(modifier))) {
		modifiers.sort()
	}
	const utility = token.slice(start)
	const important = utility.startsWith('!') || utility.endsWith('!')
	return [modifiers.join(':') + (important ? '!' : ':'), utility.replace(/^!|!$/g, '').replace(/^-/, '')]
}

// Cache only flattened strings so reactive class values are read on every call.
const cache = new Map<string, string>()

export const mergeClasses = (...classes: ClassValue[]): string => {
	const parts: string[] = []
	collect(classes, parts)
	const input = parts.join(' ').trim()
	if (!input) return ''
	const cached = cache.get(input)
	if (cached !== undefined) return cached

	const seen = new Set<string>()
	const result: string[] = []
	for (const token of input.split(/\s+/).reverse()) {
		const [scope, name] = splitUtility(token)
		const group = utilityGroup(name)
		if (group) {
			if (seen.has(scope + group)) continue
			seen.add(scope + group)
			for (const other of overrides.get(group) ?? []) seen.add(scope + other)
		}
		result.push(token)
	}
	const output = result.reverse().join(' ')
	if (input.length <= 2048) {
		if (cache.size >= 256) cache.clear()
		cache.set(input, output)
	}
	return output
}

type Variants = Record<string, Record<string, string>>
type Selection<V extends Variants> = { [K in keyof V]?: (keyof V[K] & string) | null }
type Definition<V extends Variants> = { base: ClassValue; variants: V; defaultVariants: Selection<V> }

export const recipe = <V extends Variants>({
	base,
	variants,
	defaultVariants,
}: Definition<V>): ((props?: Selection<V> & { class?: ClassValue }) => string) => {
	const keys = Object.keys(variants)
	return props => {
		const values = keys.map(key => {
			const selected = props?.[key]
			const value = selected === undefined ? defaultVariants[key] : selected
			const options = variants[key]
			return options && value != null && Object.hasOwn(options, value) ? options[value] : undefined
		})
		return mergeClasses(base, values, props?.class)
	}
}
