"use client";

import * as React from "react";
import * as LabelPrimitive from "@radix-ui/react-label";
import { Slot } from "@radix-ui/react-slot";
import { Controller, FormProvider, useFormContext, type ControllerProps, type FieldPath, type FieldValues } from "react-hook-form";
import { cn } from "@/lib/utils";

export const Form = FormProvider;
type FieldContextValue = { name: string };
const FieldContext = React.createContext<FieldContextValue>({ name: "" });
const ItemContext = React.createContext<{ id: string }>({ id: "" });

export function FormField<TFieldValues extends FieldValues, TName extends FieldPath<TFieldValues>>(props: ControllerProps<TFieldValues, TName>) {
  return <FieldContext.Provider value={{ name: props.name }}><Controller {...props} /></FieldContext.Provider>;
}

function useFormField() {
  const { name } = React.useContext(FieldContext);
  const { id } = React.useContext(ItemContext);
  const { getFieldState, formState } = useFormContext();
  const fieldState = getFieldState(name, formState);
  return { id, name, formItemId: `${id}-form-item`, formMessageId: `${id}-form-message`, ...fieldState };
}

export function FormItem({ className, ...props }: React.ComponentProps<"div">) {
  const id = React.useId();
  return <ItemContext.Provider value={{ id }}><div className={cn("space-y-2", className)} {...props} /></ItemContext.Provider>;
}
export function FormLabel({ className, ...props }: React.ComponentProps<typeof LabelPrimitive.Root>) {
  const { formItemId, error } = useFormField();
  return <LabelPrimitive.Root htmlFor={formItemId} className={cn("block text-sm font-medium", error && "text-red-600", className)} {...props} />;
}
export function FormControl(props: React.ComponentProps<typeof Slot>) {
  const { formItemId, formMessageId, error } = useFormField();
  return <Slot id={formItemId} aria-describedby={error ? formMessageId : undefined} aria-invalid={!!error} {...props} />;
}
export function FormMessage({ className, children, ...props }: React.ComponentProps<"p">) {
  const { error, formMessageId } = useFormField();
  const message = error ? String(error.message ?? "Invalid value") : children;
  return message ? <p id={formMessageId} className={cn("text-sm text-red-600", className)} {...props}>{message}</p> : null;
}
