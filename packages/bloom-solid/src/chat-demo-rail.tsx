import { ChatDemoRail as Nude, useChatDemoRail } from '@journ/nude-solid/chat-demo-rail'
import type { ComponentProps, JSX } from '@solidjs/web'
import { omit } from 'solid-js'
import { cn } from './lib/cn.js'
import { interactive } from './lib/interactive.js'
import { line } from './lib/theme.js'
import { TouchTarget } from './touch-target.jsx'
const Frame = (props: ComponentProps<typeof Nude.Frame>): JSX.Element => (
	<Nude.Frame
		{...props}
		class={cn('grid w-full grid-cols-1 gap-3 data-[orientation=horizontal]:sm:grid-cols-3', props.class)}
	/>
)
const Item = (props: ComponentProps<typeof Nude.Item>): JSX.Element => (
	<Nude.Item
		{...omit(props, 'children')}
		class={cn(
			interactive,
			line,
			'rounded-bloom flex min-w-0 flex-col items-start justify-start gap-3 border p-4 text-left text-sm/5 transition-colors data-[state=on]:border-current data-[state=on]:bg-current/5 [&>svg]:size-5 [&>svg]:shrink-0',
			props.class,
		)}
	>
		<TouchTarget>{props.children}</TouchTarget>
	</Nude.Item>
)
const ChatDemoRail = { Root: Nude.Root, Provider: Nude.Provider, Frame, Item }
export { ChatDemoRail, useChatDemoRail }
export type { ChatDemoRailProps, ChatDemoRailContextValue } from '@journ/nude-solid/chat-demo-rail'
