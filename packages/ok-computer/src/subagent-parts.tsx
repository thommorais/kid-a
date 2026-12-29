'use client'

import { part } from '@journ/nude/lib/part'
import type { Styled } from '@journ/nude/styled'
import { createStatusDisclosure, type StatusDisclosure } from './lib/status-disclosure'

const disclosure: StatusDisclosure = createStatusDisclosure('subagent')

const Root: StatusDisclosure['Root'] = disclosure.Root
const Trigger: StatusDisclosure['Trigger'] = disclosure.Trigger
const Content: StatusDisclosure['Content'] = disclosure.Content
const useSubagent: StatusDisclosure['useStatus'] = disclosure.useStatus
const Task: Styled<'div'> = part('div', 'subagent-task')
const Result: Styled<'div'> = part('div', 'subagent-result')

export { Content, Result, Root, Task, Trigger, useSubagent }
export type { StatusContextValue as ContextValue, StatusDisclosureProps as RootProps } from './lib/status-disclosure'
