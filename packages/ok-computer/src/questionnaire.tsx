import { Legend, Option, Question, Root, Submit, useQuestion, useQuestionnaire } from './questionnaire-parts'

const Questionnaire: {
	Root: typeof Root
	Question: typeof Question
	Legend: typeof Legend
	Option: typeof Option
	Submit: typeof Submit
} = { Root, Question, Legend, Option, Submit }

export { Questionnaire, useQuestion, useQuestionnaire }
export type {
	Answers,
	QuestionContextValue,
	QuestionItem as Question,
	QuestionnaireContextValue,
	RootProps as QuestionnaireProps,
} from './questionnaire-parts'
