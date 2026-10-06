interface Register {}

type IconName = Register extends { iconName: infer Name extends string } ? Name : string

export type { IconName, Register }
