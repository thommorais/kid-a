'use client'

import { createStatusDisclosure, type StatusDisclosure } from './lib/status-disclosure'

const disclosure: StatusDisclosure = createStatusDisclosure('chain-of-thought')

const Root: StatusDisclosure['Root'] = disclosure.Root
const Trigger: StatusDisclosure['Trigger'] = disclosure.Trigger
const Content: StatusDisclosure['Content'] = disclosure.Content
const useChainOfThought: StatusDisclosure['useStatus'] = disclosure.useStatus

export { Content, Root, Trigger, useChainOfThought }
export type { StatusContextValue as ContextValue, StatusDisclosureProps as RootProps } from './lib/status-disclosure'
