'use client'

import * as Nude from '@journ/ok-computer/task-parts'
import { lineTrigger } from './lib/line-parts'
import { styledContent, styledRoot, type ContentPart, type TriggerPart } from './lib/shell'

const Root: typeof Nude.Root = styledRoot(Nude.Root)
const Trigger: TriggerPart = lineTrigger(Nude.Trigger, () => ({ status: Nude.useTask().state.status }))
const Content: ContentPart = styledContent(Nude.Content)

export { Content, Root, Trigger }
