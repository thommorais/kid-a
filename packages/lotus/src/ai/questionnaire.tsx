import { Legend, Option, Question, Root, Submit } from './questionnaire-parts'

const Questionnaire: {
	Root: typeof Root
	Question: typeof Question
	Legend: typeof Legend
	Option: typeof Option
	Submit: typeof Submit
} = { Root, Question, Legend, Option, Submit }

export { Questionnaire }
export { useQuestion, useQuestionnaire } from '@journ/ok-computer/questionnaire'
export type {
	Answers,
	Question,
	QuestionContextValue,
	QuestionnaireContextValue,
	QuestionnaireProps,
} from '@journ/ok-computer/questionnaire'
