import type { JSX } from '@solidjs/web'
import { Preview } from './lib/preview.jsx'
export type ContextProps = { used: number; limit: number; class?: string; children?: JSX.Element }
export const Context = (props: ContextProps): JSX.Element => {
	const percent = () => (props.limit > 0 ? Math.max(0, Math.min(100, Math.round((100 * props.used) / props.limit))) : 0)
	return (
		<Preview class={props.class} label={percent() + '% context'}>
			<span class='ok-bar'>
				<strong>Context</strong>
				<span>
					{props.used} / {props.limit}
				</span>
			</span>
			<progress aria-label='Context used' value={percent()} max={100} />
			{props.children}
		</Preview>
	)
}
