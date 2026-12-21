import type { JSX } from '@solidjs/web'
import { Preview } from './lib/preview.jsx'
import { safeUrl, sourceName } from './lib/links.js'
import type { Source } from './sources.jsx'
export type InlineCitationProps = Source & { label?: string; class?: string }
export const InlineCitation = (props: InlineCitationProps): JSX.Element => (
	<Preview class={props.class} label={props.label ?? sourceName(props.url)}>
		<a href={safeUrl(props.url)} rel='noopener noreferrer' target='_blank'>
			{props.title ?? props.url}
		</a>
		<span>{props.description}</span>
	</Preview>
)
