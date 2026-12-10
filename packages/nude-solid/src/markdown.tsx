import { Dynamic, type JSX } from '@solidjs/web'
import { stringify as commas } from 'comma-separated-tokens'
import type { Element, ElementContent, Properties } from 'hast'
import { find, html, svg, type Schema } from 'property-information'
import { createComponent, createMemo, type Component } from 'solid-js'
import { stringify as spaces } from 'space-separated-tokens'
import { defaultUrlTransform, markdownTree, type MarkdownTreeOptions } from './lib/markdown-tree.js'

type MarkdownComponentProps<Tag extends keyof JSX.IntrinsicElements> = JSX.IntrinsicElements[Tag] & {
	node: Element
	children?: JSX.Element
}

type MarkdownComponents = {
	[Tag in keyof JSX.IntrinsicElements]?: Component<MarkdownComponentProps<Tag>>
}

type MarkdownProps = Omit<MarkdownTreeOptions, 'children'> & {
	children?: string | null
	components?: MarkdownComponents
	class?: string
}

const attributes = (properties: Properties, schema: Schema): Record<string, unknown> => {
	const result: Record<string, unknown> = {}
	for (const [property, value] of Object.entries(properties)) {
		if (value === null || value === undefined || value === false) continue
		const info = find(schema, property)
		if (Array.isArray(value)) result[info.attribute] = info.commaSeparated ? commas(value) : spaces(value)
		else if (value === true) result[info.attribute] = info.boolean || info.overloadedBoolean ? true : ''
		else result[info.attribute] = String(value)
	}
	return result
}

const renderNodes = (
	nodes: readonly ElementContent[],
	components: MarkdownComponents | undefined,
	schema: Schema,
): JSX.Element[] => nodes.map(node => renderNode(node, components, schema))

const renderNode = (node: ElementContent, components: MarkdownComponents | undefined, schema: Schema): JSX.Element => {
	if (node.type === 'text') return node.value
	if (node.type !== 'element') return undefined
	const space = node.tagName === 'svg' ? svg : schema
	const props = attributes(node.properties, space)
	const children = renderNodes(node.children, components, space)
	const override = components?.[node.tagName as keyof MarkdownComponents] as
		| Component<Record<string, unknown>>
		| undefined
	if (override) return createComponent(override, { ...props, node, children })
	return createComponent(Dynamic, { component: node.tagName, ...props, children } as Parameters<typeof Dynamic>[0])
}

const Markdown = (props: MarkdownProps): JSX.Element => {
	const tree = createMemo(() =>
		markdownTree({
			children: props.children,
			remarkPlugins: props.remarkPlugins,
			rehypePlugins: props.rehypePlugins,
			remarkRehypeOptions: props.remarkRehypeOptions,
			allowedElements: props.allowedElements,
			disallowedElements: props.disallowedElements,
			allowElement: props.allowElement,
			unwrapDisallowed: props.unwrapDisallowed,
			skipHtml: props.skipHtml,
			urlTransform: props.urlTransform,
		}),
	)
	return (
		<div data-slot='markdown' class={props.class}>
			{renderNodes(tree().children as ElementContent[], props.components, html)}
		</div>
	)
}

export { Markdown, defaultUrlTransform }
export type { MarkdownComponentProps, MarkdownComponents, MarkdownProps }
export type { AllowElement, UrlTransform } from './lib/markdown-tree.js'
