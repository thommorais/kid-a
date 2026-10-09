type FrameState = {
	readonly animated: boolean
	readonly interactive: boolean
	readonly now: number
	readonly lastTick: number
	readonly minGap: number
}

type FrameAction = 'stop' | 'skip' | 'draw'

const frameAction = ({ animated, interactive, now, lastTick, minGap }: FrameState): FrameAction => {
	if (!animated && !interactive) return 'stop'
	if (!interactive && now - lastTick < minGap) return 'skip'
	return 'draw'
}

const minGapOf = (frameRate: number): number => 1000 / frameRate

export { frameAction, minGapOf }

export type { FrameAction, FrameState }
