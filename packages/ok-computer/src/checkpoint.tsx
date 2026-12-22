import { Label, Restore, Root, useCheckpoint } from './checkpoint-parts'

const Checkpoint: {
	Root: typeof Root
	Label: typeof Label
	Restore: typeof Restore
} = { Root, Label, Restore }

export { Checkpoint, useCheckpoint }
export type { CheckpointContextValue, RootProps as CheckpointProps } from './checkpoint-parts'
