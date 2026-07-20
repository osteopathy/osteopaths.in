import { createFormHook } from "@tanstack/react-form";
import { createFormHookContexts } from '@tanstack/react-form'
export const { fieldContext, useFieldContext, formContext, useFormContext  } = createFormHookContexts()

export const { useAppForm: useForm, withForm } = createFormHook({
	fieldComponents: {},
	formComponents: {},
  fieldContext,
	formContext,
})
