"use client";

import { Field, FieldDescription, FieldGroup, FieldLabel } from "../ui/field";
import Spinner from "../ui/spinner";
import { Controller, useForm } from "react-hook-form";
import {
  CreateMilestoneInput,
  createMilestoneSchema,
  UpdateMilestoneInput,
  updateMilestoneSchema,
} from "@/schemas/milestone.schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { GoalVersion, Milestone, UpdateMilestoneResponse } from "@/types/milestone";
import z from "zod";
import { updateMilestone } from "@/lib/api/milestones";
import { useState } from "react";
import { Input } from "../ui/input";
import { InputGroup, InputGroupAddon, InputGroupText, InputGroupTextarea } from "../ui/input-group";
import { RadioGroup, RadioGroupItem } from "../ui/radio-group";
import { Label } from "../ui/label";
import { MilestoneFormShell } from "./MilestoneFormShell";
import { ArrowRight, Hash, ListChecks } from "lucide-react";


type Props =
  | { mode: "create"; subjectId: number; onNext: (data: CreateMilestoneInput) => void; }
  | { mode: "edit"; subjectId: number, milestone: Milestone, pendingGoals: GoalVersion | null; onSuccess: (data: UpdateMilestoneResponse) => void };

export default function MilestoneForm(props: Props) {
  const { mode } = props;
  const subjectId = props.subjectId;
  const schema = mode === "edit" ? updateMilestoneSchema : createMilestoneSchema;
  const goals = mode === "edit" ? (props.pendingGoals ?? props.milestone) : null;


  const [formError, setFormError] = useState<string>("")

  const defaultValues = mode === "edit"
    ? {
      title: props.milestone.title,
      description: props.milestone.description ?? undefined,
      daily_minimum: goals?.daily_minimum ?? undefined,
      daily_minimum_unit: goals?.daily_minimum_unit ?? undefined,
      weekly_minimum: goals?.weekly_minimum ?? undefined,
    }
    : {
      type: "counter",
      title: "",
      description: "",
      weekly_minimum: undefined,
      daily_minimum: undefined,
      daily_minimum_unit: "",
    };

  type FormInput = z.input<typeof schema>;
  type FormOutput = z.output<typeof schema>;

  const form = useForm<FormInput, unknown, FormOutput>({
    resolver: zodResolver(schema),
    defaultValues,
  });


  async function onSubmit(data: FormOutput) {
    setFormError("")
    try {
      if (mode === "create") {
        props.onNext(createMilestoneSchema.parse(data));
      } else {
        const dirty = form.formState.dirtyFields
        const changed = Object.fromEntries(
          Object.entries(data).filter(([key]) => dirty[key as keyof typeof dirty])
        )
        const response = await updateMilestone(subjectId, props.milestone.id, changed as UpdateMilestoneInput)
        props.onSuccess(response);
      }
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "An error occurred. Please try again.")
    }
  }


  return (
    <MilestoneFormShell
      step={1}
      mode={mode}
      heading={mode === 'create' ? "Define the milestone" : "Update the milestone"}
      description={mode === "create"
        ? "Give this checkpoint a clear name, cadence, and tracking style."
        : "Refine the details while keeping your existing progress intact."}
    >
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <FieldGroup>
          <div className="flex flex-col gap-5">
            <Controller
              name="title"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel className="text-sm font-medium text-slate-200" htmlFor={field.name}>Milestone Title<span className="text-red-400">*</span> </FieldLabel>
                  <Input
                    {...field}
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    placeholder="e.g. Finish DDIA or complete a system design course"
                    className="h-12 rounded-xl border-white/10 bg-white/[0.035] px-4 text-white focus-visible:border-amber-400/70 focus-visible:ring-amber-400/10"
                  />
                  {fieldState.invalid && (
                    <p className="form-error">{fieldState.error?.message}</p>
                  )}
                </Field>
              )}
            />

            <Controller
              name="description"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel className="text-sm font-medium text-slate-200" htmlFor={field.name}>Description <span className="text-slate-500">(optional)</span></FieldLabel>
                  <InputGroup className="text-slate-200 rounded-xl border-white/10 bg-white/[0.035] transition-colors focus-within:border-amber-400/70 focus-within:ring-2 focus-within:ring-amber-400/10">
                    <InputGroupTextarea
                      {...field}
                      id={field.name}
                      aria-invalid={fieldState.invalid}
                      placeholder="Describe what success looks like for this milestone"
                      rows={6}
                      maxLength={2000}
                      className="min-h-24 resize-none p-4"
                    />
                    <InputGroupAddon align="block-end" className="p-3">
                      <InputGroupText className={`tabular-nums text-xs transition-colors ${(field.value?.length || 0) >= 2000 ?
                        'text-red-400 font-medium' :
                        (field.value?.length || 0) >= 1800
                          ? "text-amber-400"
                          : "text-slate-400"
                        }  `}>
                        {field.value?.length || 0} / 2000
                      </InputGroupText>
                    </InputGroupAddon>
                  </InputGroup>

                  {fieldState.invalid && (
                    <p className="form-error">{fieldState.error?.message}</p>
                  )}

                </Field>
              )}
            />


            <div className="grid gap-4 sm:grid-cols-[1fr_1fr]">
              <Controller
                name="daily_minimum"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel className="text-sm font-medium text-slate-200" htmlFor={field.name}>Daily Minimum <span className="text-slate-500">(optional)</span></FieldLabel>
                    <Input
                      {...field}
                      value={(field.value as number | undefined) ?? ""}
                      id={field.name}
                      aria-invalid={fieldState.invalid}
                      placeholder="3"
                      type="number"
                      className="h-12 rounded-xl border-white/10 bg-white/[0.035] px-4 text-white focus-visible:border-amber-400/70 focus-visible:ring-amber-400/10"
                    />

                    <FieldDescription className="text-zinc-400">Recommended. Set to gain daily xp.</FieldDescription>

                    {mode === "edit" && (
                      <p className="mt-1 text-xs text-amber-400">Changes take effect next Monday.</p>
                    )}

                    {fieldState.invalid && (
                      <p className="form-error">{fieldState.error?.message}</p>
                    )}

                  </Field>
                )}
              />
              <Controller
                name="daily_minimum_unit"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel className="text-sm font-medium text-slate-200" htmlFor={field.name}>Unit <span className="text-slate-500">(optional)</span></FieldLabel>
                    <Input
                      {...field}
                      id={field.name}
                      aria-invalid={fieldState.invalid}
                      placeholder="e.g: Chapters, Pages"
                      className="h-12 rounded-xl placeholder:slate-300 border-white/10 bg-white/[0.035] px-4 text-white focus-visible:border-amber-400/70 focus-visible:ring-amber-400/10"
                    />

                    {fieldState.invalid && (
                      <p className="form-error">{fieldState.error?.message}</p>
                    )}

                  </Field>
                )}
              />
            </div>

            <Controller
              name="weekly_minimum"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel className="text-sm font-medium text-slate-200" htmlFor={field.name}>Weekly Minimum <span className="text-slate-500">(optional)</span></FieldLabel>
                  <Input
                    {...field}
                    value={(field.value as number | undefined) ?? ""}
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    placeholder="5"
                    type="number"
                    className="h-12 rounded-xl border-white/10 bg-white/[0.035] px-4 text-white focus-visible:border-amber-400/70 focus-visible:ring-amber-400/10"
                  />

                  <FieldDescription className="text-zinc-400">Recommended. Set to gain weekly xp.</FieldDescription>

                  {mode === "edit" && (
                    <p className="mt-1 text-xs text-amber-400">Changes take effect next Monday.</p>
                  )}

                  {fieldState.invalid && (
                    <p className="form-error">{fieldState.error?.message}</p>
                  )}

                </Field>
              )}
            />

            {/* Type is chosen ONCE at create. Never editable. */}
            {mode === "create" && (
              <Controller
                name="type"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel className="text-sm font-medium text-slate-200" htmlFor={field.name}>How will you track it? <span className="text-red-400">*</span></FieldLabel>
                    <RadioGroup className="grid gap-3 sm:grid-cols-2" name={field.name} value={field.value} onValueChange={field.onChange} onBlur={field.onBlur}>
                      <Label htmlFor="option-1" className="flex cursor-pointer items-start gap-3 rounded-xl border border-white/10 bg-white/[0.025] p-4 transition has-[[data-state=checked]]:border-amber-400/30 has-[[data-state=checked]]:bg-amber-400/[0.06]">
                        <RadioGroupItem value="counter" id="option-1" className="mt-0.5" />
                        <Hash className="mt-0.5 size-4 text-amber-300" />
                        <span>
                          <strong className="block text-sm text-slate-200">Counter</strong>
                          <span className="mt-1 block text-xs leading-5 text-slate-500">Track a number toward a target.</span>
                        </span>
                      </Label>

                      <Label htmlFor="option-2" className="flex cursor-pointer items-start gap-3 rounded-xl border border-white/10 bg-white/[0.025] p-4 transition has-[[data-state=checked]]:border-amber-400/30 has-[[data-state=checked]]:bg-amber-400/[0.06]">
                        <RadioGroupItem value="checklist" id="option-2" className="mt-0.5" />
                        <ListChecks className="mt-0.5 size-4 text-amber-300" />
                        <span>
                          <strong className="block text-sm text-slate-200">Checklist</strong>
                          <span className="mt-1 block text-xs leading-5 text-slate-500">Complete a defined set of items.</span>
                        </span>
                      </Label>
                    </RadioGroup>

                    {fieldState.invalid && (
                      <p className="form-error">{fieldState.error?.message}</p>
                    )}

                  </Field>

                )}
              />
            )}

          </div>
        </FieldGroup>



        <button
          type="submit"
          className="mt-8 cursor-pointer inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 text-sm font-semibold text-white shadow-lg shadow-amber-950/20 transition hover:-translate-y-0.5 hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-50"
          disabled={form.formState.isSubmitting}
        >
          {form.formState.isSubmitting ? (
            <span className="submit-btn-loading">
              <Spinner />
              Saving...
            </span>
          ) : mode === "edit" ? (
            "Save changes"
          ) : (
            <>
              Continue to setup
              <ArrowRight className="size-4" />
            </>
          )}
        </button>
        {formError && <p className="mt-4 rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-300">{formError}</p>}
      </form>
    </MilestoneFormShell >



  );
}
