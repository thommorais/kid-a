/** Augmented by the file the lozenge CLI generates. `iconName` holds the union of the configured icon names. */
export interface Register {}

export type IconName = Register extends { iconName: infer Name extends string } ? Name : string
