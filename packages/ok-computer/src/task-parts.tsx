'use client'

import { createStatusDisclosure, type StatusDisclosure } from './lib/status-disclosure'

const disclosure: StatusDisclosure = createStatusDisclosure('task')

const Root: StatusDisclosure['Root'] = disclosure.Root
const Trigger: StatusDisclosure['Trigger'] = disclosure.Trigger
const Content: StatusDisclosure['Content'] = disclosure.Content
const useTask: StatusDisclosure['useStatus'] = disclosure.useStatus

export { Content, Root, Trigger, useTask }
export type { StatusContextValue as ContextValue, StatusDisclosureProps as RootProps } from './lib/status-disclosure'
