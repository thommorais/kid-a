import { Questionnaire as Nude, useQuestion, useQuestionnaire } from '@journ/ok-computer-solid/questionnaire'
import type { ComponentProps, JSX } from '@solidjs/web'
import { omit } from 'solid-js'
import { button } from './button.jsx'
import { confirmationFrame } from './lib/ai-classes.js'
import { cn } from './lib/cn.js'
import { labelledButton } from './lib/labelled-button.jsx'

const Root = (props: ComponentProps<typeof Nude.Root>): JSX.Element => (
	<Nude.Root {...omit(props, 'class')} class={cn(confirmationFrame, 'gap-4', props.class)} />
)
const Question = (props: ComponentProps<typeof Nude.Question>): JSX.Element => (
	<Nude.Question {...omit(props, 'class')} class={cn('flex min-w-0 flex-col gap-1.5', props.class)} />
)
const Legend = (props: ComponentProps<typeof Nude.Legend>): JSX.Element => (
	<Nude.Legend {...omit(props, 'class')} class={cn('mb-1 text-sm/6 font-medium', props.class)} />
)
const Option = (props: ComponentProps<typeof Nude.Option>): JSX.Element => (
	<Nude.Option {...omit(props, 'class')} class={cn('flex items-center gap-2 text-sm/6', props.class)} />
)

const Questionnaire = {
	Root,
	Provider: Nude.Provider,
	Question,
	QuestionProvider: Nude.QuestionProvider,
	Legend,
	Option,
	Submit: labelledButton(Nude.Submit, button({ tone: 'neutral', class: 'self-end' }), 'Submit'),
}

export { Questionnaire, useQuestion, useQuestionnaire }
export type {
	Answers,
	Question,
	QuestionContextValue,
	QuestionnaireContextValue,
	QuestionnaireProps,
} from '@journ/ok-computer-solid/questionnaire'
