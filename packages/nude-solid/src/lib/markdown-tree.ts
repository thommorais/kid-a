import type { Element, Parents, Root } from 'hast'
import { urlAttributes } from 'html-url-attributes'
import remarkParse from 'remark-parse'
import remarkRehype, { type Options as RemarkRehypeOptions } from 'remark-rehype'
import { unified, type PluggableList } from 'unified'
import { visit } from 'unist-util-visit'
import { VFile } from 'vfile'

type UrlTransform = (url: string, key: string, node: Readonly<Element>) => string | null | undefined
type AllowElement = (element: Readonly<Element>, index: number, parent: Readonly<Parents> | undefined) => boolean

type MarkdownTreeOptions = {
	children?: string | null
	remarkPlugins?: PluggableList
	rehypePlugins?: PluggableList
	remarkRehypeOptions?: Readonly<RemarkRehypeOptions>
	allowedElements?: readonly string[]
	disallowedElements?: readonly string[]
	allowElement?: AllowElement
	unwrapDisallowed?: boolean
	skipHtml?: boolean
	urlTransform?: UrlTransform | null
}

const SAFE_PROTOCOL = /^(https?|ircs?|mailto|xmpp)$/i

const defaultUrlTransform = (value: string): string => {
	const colon = value.indexOf(':')
	const question = value.indexOf('?')
	const hash = value.indexOf('#')
	const slash = value.indexOf('/')
	if (
		colon === -1 ||
		(slash !== -1 && colon > slash) ||
		(question !== -1 && colon > question) ||
		(hash !== -1 && colon > hash) ||
		SAFE_PROTOCOL.test(value.slice(0, colon))
	)
		return value
	return ''
}

const markdownTree = (options: MarkdownTreeOptions): Root => {
	if (options.allowedElements && options.disallowedElements)
		throw new Error('Unexpected combined `allowedElements` and `disallowedElements`, expected one or the other')

	const processor = unified()
		.use(remarkParse)
		.use(options.remarkPlugins ?? [])
		.use(remarkRehype, { ...options.remarkRehypeOptions, allowDangerousHtml: true })
		.use(options.rehypePlugins ?? [])
	const file = new VFile(options.children ?? '')
	const tree = processor.runSync(processor.parse(file), file) as Root
	const transform = options.urlTransform ?? defaultUrlTransform

	visit(tree, (node, index, parent) => {
		if (node.type === 'raw' && parent && typeof index === 'number') {
			if (options.skipHtml) parent.children.splice(index, 1)
			else parent.children[index] = { type: 'text', value: node.value }
			return index
		}
		if (node.type !== 'element') return undefined
		for (const [key, test] of Object.entries(urlAttributes)) {
			if (!Object.hasOwn(node.properties, key)) continue
			if (test === null || test.includes(node.tagName))
				node.properties[key] = transform(String(node.properties[key] ?? ''), key, node) ?? undefined
		}
		let remove = options.allowedElements
			? !options.allowedElements.includes(node.tagName)
			: (options.disallowedElements?.includes(node.tagName) ?? false)
		if (!remove && options.allowElement && typeof index === 'number')
			remove = !options.allowElement(node, index, parent)
		if (remove && parent && typeof index === 'number') {
			if (options.unwrapDisallowed && node.children) parent.children.splice(index, 1, ...node.children)
			else parent.children.splice(index, 1)
			return index
		}
		return undefined
	})
	return tree
}

export { defaultUrlTransform, markdownTree }
export type { AllowElement, MarkdownTreeOptions, UrlTransform }
