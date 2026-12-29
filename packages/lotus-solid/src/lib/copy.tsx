import { useCopyButton, type CopyStatus } from '@journ/ok-computer-solid/code-block'
import type { JSX } from '@solidjs/web'
import { cn } from './cn.js'
import { interactive } from './interactive.js'

const copyLabels: Record<CopyStatus, string> = { idle: 'Copy', copied: 'Copied', failed: 'Copy failed' }
const CopyLabel = (): JSX.Element => {
	const context = useCopyButton()
	return <>{copyLabels[context.state.status]}</>
}
const smallAction: string = cn(interactive, 'rounded-full px-2.5 py-0.5 font-mono text-xs/5')

export { CopyLabel, smallAction }
