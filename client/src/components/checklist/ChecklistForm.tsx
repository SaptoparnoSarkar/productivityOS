"use client";

import Spinner from "../ui/spinner";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "../ui/field";
import {
  ChecklistFormInput,
  ChecklistFormOutput,
  checklistFormSchema,
} from "@/schemas/checklist.schema";
import { Input } from "../ui/input";
import { Check } from "lucide-react";
import { MilestoneFormShell } from "../milestones/MilestoneFormShell";

type Props = {
  onSubmit: (values: ChecklistFormOutput) => void | Promise<void>;
  onBack?: () => void;
};

export function ChecklistForm({ onSubmit, onBack }: Props) {
  const form = useForm<ChecklistFormInput, unknown, ChecklistFormOutput>({
    resolver: zodResolver(checklistFormSchema),
    defaultValues: {
      label: "",
      target_count: 10,
    },
  });

  return (
    <MilestoneFormShell
      step={2}
      heading="Set up the checklist"
      description="Add the first item and choose how many items will complete this milestone."
      onBack={onBack}
    >
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <FieldGroup>
          <div className="flex flex-col gap-5">
            <>
              <Controller
                name="label"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel className="text-sm font-medium text-slate-200" htmlFor={field.name}>First Item <span className="text-red-400">*</span></FieldLabel>
                    <Input
                      {...field}
                      id={field.name}
                      aria-invalid={fieldState.invalid}
                      placeholder="e.g. Finish the chapter Load Balancing"
                      autoComplete="off"
                      className="h-12 rounded-xl border-white/10 bg-white/[0.035] px-4 text-white focus-visible:border-amber-400/70 focus-visible:ring-amber-400/10"
                    />
                    {fieldState.invalid && (
                      <p className="form-error">{fieldState.error?.message}</p>
                    )}
                  </Field>
                )}
              />
              <Controller
                name="target_count"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel className="text-sm font-medium text-slate-200" htmlFor={field.name}>Target Count <span className="text-red-400">*</span></FieldLabel>
                    <Input
                      {...field}
                      id={field.name}
                      value={(field.value as number | undefined) ?? ""}
                      type="number"
                      aria-invalid={fieldState.invalid}
                      placeholder="e.g. 100"
                      autoComplete="off"
                      className="h-12 rounded-xl border-white/10 bg-white/[0.035] px-4 text-white focus-visible:border-amber-400/70 focus-visible:ring-amber-400/10"
                    />
                    <FieldDescription className="text-zinc-400">
                      How many items are you aiming for?
                    </FieldDescription>
                    {fieldState.invalid && (
                      <p className="form-error">{fieldState.error?.message}</p>
                    )}
                  </Field>
                )}
              />
            </>
          </div>
        </FieldGroup>

        <button
          type="submit"
          className="mt-8 inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 text-sm font-semibold text-white shadow-lg shadow-amber-950/20 transition hover:-translate-y-0.5 hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-50"
          disabled={form.formState.isSubmitting}
        >
          {form.formState.isSubmitting ? (
            <span className="submit-btn-loading">
              <Spinner /> Saving...
            </span>
          ) : (
            <>
              <Check className="size-4" />
              Create milestone
            </>
          )}
        </button>
      </form>
    </MilestoneFormShell>
  )
}
