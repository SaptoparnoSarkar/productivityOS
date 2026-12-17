"use client";

import {
  createSubjectSchema,
  updateSubjectSchema,
} from "@/schemas/subject.schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Controller, useForm } from "react-hook-form";
import { createSubject, updateSubject } from "@/lib/api/subjects";
import { useState } from "react";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "../ui/field";
import type { CreateSubjectInput, Subject, UpdateSubjectInput } from "@/types/subject";
import Spinner from "../ui/spinner";
import { Input } from "../ui/input";
import { InputGroup, InputGroupAddon, InputGroupText, InputGroupTextarea } from "../ui/input-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Switch } from "../ui/switch";
import { motion, useReducedMotion } from "framer-motion";
import { BookOpen, CalendarDays, Flag, Focus, Sparkles, TimerReset } from "lucide-react";



type Props =
  | { mode: "create"; onSuccess: () => void }
  | { mode: "edit"; subject: Subject; onSuccess: () => void };

export default function SubjectForm(props: Props) {

  const [formError, setFormError] = useState<string>("");
  const { mode, onSuccess } = props;

  const defaultValues =
    mode === "edit" ?
      {
        title: props.subject.title,
        due_date: props.subject.due_date ?? undefined,
        description: props.subject.description ?? undefined
      } : {
        type: "completable",
        title: "",
        has_pomodoro: false,
        description: "",
        due_date: undefined
      };

  const schema = props.mode === "edit" ? updateSubjectSchema : createSubjectSchema;

  type FormInput = z.input<typeof schema>;
  type FormOutput = z.output<typeof schema>;

  const form = useForm<FormInput, unknown, FormOutput>({
    resolver: zodResolver(schema),
    defaultValues,
  });

  const reduceMotion = useReducedMotion();


  async function onSubmit(data: FormOutput) {
    setFormError("");
    try {
      if (mode === "create") {
        await createSubject(data as CreateSubjectInput);
      } else {
        await updateSubject(props.subject.id, data as UpdateSubjectInput);
      }
      onSuccess();
    } catch (error) {
      if (error instanceof Error) {
        setFormError(error.message);
      } else {
        setFormError("An error occurred. Please try again.");
      }
    }
  }

  return (
    <div className="relative isolate grid w-full max-w-6xl overflow-hidden rounded-[32px] border border-white/10 bg-[var(--th-panel,#0d0d14)] shadow-[0_32px_100px_rgba(0,0,0,0.45)] lg:grid-cols-[0.85fr_1.15fr]">
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-28 -z-10 size-80 rounded-full bg-violet-600/20 blur-3xl"
        animate={reduceMotion ? undefined : { x: [0, 48, 12, 0], y: [0, 24, 68, 0], scale: [1, 1.12, 0.96, 1] }}
        transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
      />

      <aside className="relative flex min-h-[640px] flex-col justify-between overflow-hidden border-b border-white/10 bg-white/[0.025] p-8 sm:p-10 lg:border-b-0 lg:border-r">
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(color-mix(in_srgb,var(--color-white)_2.5%,transparent)_1px,transparent_1px),linear-gradient(90deg,color-mix(in_srgb,var(--color-white)_2.5%,transparent)_1px,transparent_1px)] bg-[size:36px_36px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />

        <div>
          <div className="mb-8 grid size-12 place-items-center rounded-2xl border border-violet-400/20 bg-violet-400/10 text-violet-300">
            <BookOpen className="size-5" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-violet-300/80">
            {mode === "create" ? "Create a focus lane" : "Refine your focus lane"}
          </p>
          <h1 className="mt-4 max-w-md text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            {mode === "create" ? "Give your next goal a home." : "Keep the goal clear and current."}
          </h1>
          <p className="mt-5 max-w-md text-base leading-7 text-slate-400">
            Subjects connect your milestones, focus sessions, and earned XP into one clear story of progress.
          </p>
        </div>

        <div className="mt-12 space-y-3">
          {[
            { icon: Flag, text: "Break the work into milestones" },
            { icon: TimerReset, text: "Attach focused Pomodoro sessions" },
            { icon: Focus, text: "See progress without losing direction" },
          ].map(({ icon: Icon, text }, index) => (
            <div key={text} className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-black/15 p-3.5 text-sm text-slate-300">
              <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-white/[0.06] text-violet-300">
                <Icon className="size-4" />
              </span>
              <span>{text}</span>
              <span className="ml-auto text-xs tabular-nums text-white/20">0{index + 1}</span>
            </div>
          ))}
        </div>
      </aside>

      <div className="bg-[var(--th-panel,#12121a)]/90 p-6 sm:p-10 lg:p-12">
        <div className="mb-9">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-300">
            <Sparkles className="size-3.5 text-violet-300" />
            {mode === "create" ? "New subject" : "Subject settings"}
          </div>
          <h2 className="text-3xl font-semibold tracking-tight text-white">
            {mode === "create" ? "Set the foundation" : "Update the details"}
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-400">
            {mode === "create"
              ? "Start simple. You can add milestones and more detail afterward."
              : "Adjust the description or deadline without changing your existing progress."}
          </p>
        </div>

        <form onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>

            {mode === "create" ? (
              <div className="flex flex-col gap-5">

                <Controller
                  name="title"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel className="text-sm font-medium text-slate-200" htmlFor={field.name}>Subject Title <span className="text-red-400">*</span></FieldLabel>
                      <Input
                        {...field}
                        id={field.name}
                        aria-invalid={fieldState.invalid}
                        placeholder="e.g. System Design"
                        autoComplete="off"
                        className="h-12 rounded-xl border-white/10 bg-white/[0.035] px-4 text-white placeholder:text-slate-600 focus-visible:border-violet-400/70 focus-visible:ring-violet-400/10"
                      />
                      {fieldState.invalid && (
                        <FieldError className="text-red-500" errors={[fieldState.error]} />
                      )}

                    </Field>
                  )}
                />

                <Controller
                  name="description"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel className="text-sm font-medium text-slate-200" htmlFor={field.name}>
                        Description <span className="text-slate-400">(optional)</span>
                      </FieldLabel>
                      <InputGroup className="rounded-xl border-white/10 bg-white/[0.035] transition-colors focus-within:border-violet-400/70 focus-within:ring-2 focus-within:ring-violet-400/10">
                        <InputGroupTextarea
                          {...field}
                          id={field.name}
                          aria-invalid={fieldState.invalid}
                          placeholder="What does progress in this subject look like?"
                          rows={6}
                          className="min-h-24 resize-none p-4 text-white"
                          maxLength={200}
                        />
                        <InputGroupAddon align="block-end" className="p-3">
                          <InputGroupText className={`tabular-nums text-xs transition-colors ${(field.value?.length || 0) >= 200
                            ? 'text-red-400 font-medium'
                            : (field.value?.length || 0) >= 180
                              ? 'text-amber-400'
                              : (field.value?.length || 0) > 200
                                ? 'text-red-500'
                                : 'text-zinc-400'
                            }`}>
                            {field.value?.length || 0}/200 characters
                          </InputGroupText>
                        </InputGroupAddon>
                      </InputGroup>

                      {fieldState.invalid && (
                        <FieldError className="text-red-500" errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />

                <Controller
                  name="type"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field orientation="vertical" data-invalid={fieldState.invalid}>
                      <FieldLabel className="text-sm font-medium text-slate-200" htmlFor={field.name}>Type<span className="text-red-400">*</span></FieldLabel>

                      <Select name={field.name} value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger
                          id={field.name}
                          aria-invalid={fieldState.invalid}
                          onBlur={field.onBlur}
                          ref={field.ref}
                          className="h-12 w-full cursor-pointer rounded-xl border-white/10 bg-white/[0.035] px-4 text-zinc-100 focus:border-violet-400/70 focus:ring-2 focus:ring-violet-400/10"
                        >
                          <SelectValue placeholder="Select Type" />
                        </SelectTrigger>
                        <SelectContent position="popper" className="border-white/10 bg-[var(--th-raised,#1a1a24)] text-white cursor-pointer ">
                          <SelectItem value="completable" className="hover:bg-violet-500/20 cursor-pointer transition-colors">Completable</SelectItem>
                          <SelectItem value="ongoing" className="hover:bg-violet-500/20 cursor-pointer transition-colors">Ongoing</SelectItem>
                        </SelectContent>
                      </Select>
                      <FieldDescription className="text-zinc-400">Completable subjects can be marked done.</FieldDescription>

                      {fieldState.invalid && (
                        <FieldError className="text-red-500" errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />

                <Controller
                  name="has_pomodoro"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field className={`rounded-xl border border-white/10 bg-white/[0.025] ${field.value ? "bg-green-500/20" : ""}  p-4`} orientation="horizontal" data-invalid={fieldState.invalid}>

                      <FieldLabel className="text-sm font-medium text-slate-200" htmlFor={field.name}>Enable Pomodoro<span className="text-slate-500">(optional)</span></FieldLabel>

                      <Switch
                        id={field.name}
                        name="Pomodoro"
                        aria-invalid={fieldState.invalid}
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        className="cursor-pointer"
                      />


                      {fieldState.invalid && (
                        <FieldError className="text-red-500" errors={[fieldState.error]} />
                      )}

                    </Field>
                  )}
                />

                <Field
                  data-invalid={!!form.formState.errors.due_date}
                >
                  <FieldLabel className="text-sm font-medium text-slate-200" htmlFor="due_date"><CalendarDays className="size-4 text-slate-500" /> Due Date <span className="text-slate-500">(optional)</span></FieldLabel>
                  <Input
                    type="date"
                    id="due_date"
                    {...form.register("due_date")}
                    style={{ colorScheme: "dark" }}
                    className="h-12 w-full cursor-pointer rounded-xl border-white/10 bg-white/[0.035] px-4 text-zinc-100 focus-visible:border-violet-400/70 focus-visible:ring-violet-400/10"
                    aria-invalid={!!form.formState.errors.due_date}
                    min={new Date(new Date().setHours(0, 0, 0, 0) + (1000 * 60 * 60 * 24)).toISOString().split("T")[0]}

                  />
                  {form.formState.errors.due_date && (
                    <FieldError className="text-red-500" errors={[form.formState.errors.due_date]} />
                  )}
                </Field>

              </div>
            ) : (
              <div className="flex flex-col gap-5">
                <Controller
                  name="description"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel className="text-sm font-medium text-slate-200" htmlFor={field.name}>
                        Description <span className="text-slate-400">(optional)</span>
                      </FieldLabel>
                      <InputGroup className="rounded-xl border-white/10 bg-white/[0.035] transition-colors focus-within:border-violet-400/70 focus-within:ring-2 focus-within:ring-violet-400/10">
                        <InputGroupTextarea
                          {...field}
                          id={field.name}
                          aria-invalid={fieldState.invalid}
                          placeholder="What does progress in this subject look like?"
                          rows={6}
                          className="min-h-24 resize-none p-4 text-white"
                          maxLength={200}
                        />
                        <InputGroupAddon align="block-end" className="p-3">
                          <InputGroupText className={`tabular-nums text-xs transition-colors ${(field.value?.length || 0) >= 200
                            ? 'text-red-400 font-medium'
                            : (field.value?.length || 0) >= 180
                              ? 'text-amber-400'
                              : 'text-zinc-400'
                            }`}>
                            {field.value?.length || 0}/200 characters
                          </InputGroupText>
                        </InputGroupAddon>
                      </InputGroup>

                      {fieldState.invalid && (
                        <FieldError className="text-red-500" errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />

                <Field
                  data-invalid={!!form.formState.errors.due_date}
                >
                  <FieldLabel className="text-sm font-medium text-slate-200" htmlFor="due_date"><CalendarDays className="size-4 text-slate-500" /> Due Date <span className="text-slate-500">(optional)</span></FieldLabel>
                  <Input
                    type="date"
                    id="due_date"
                    {...form.register("due_date")}
                    style={{ colorScheme: "dark" }}
                    className="h-12 w-full cursor-pointer rounded-xl border-white/10 bg-white/[0.035] px-4 text-zinc-100 focus-visible:border-violet-400/70 focus-visible:ring-violet-400/10"
                    aria-invalid={!!form.formState.errors.due_date}
                    min={new Date(new Date().setHours(0, 0, 0, 0) + (1000 * 60 * 60 * 24)).toISOString().split("T")[0]}

                  />
                  {form.formState.errors.due_date && (
                    <FieldError className="text-red-500" errors={[form.formState.errors.due_date]} />
                  )}
                </Field>
              </div>
            )}
          </FieldGroup>
          {formError && <p className="mt-4 rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-300">{formError}</p>}

          <button
            type="submit"
            className="mt-8 inline=flex h-12 w-full items-center justify-center rounded-xl bg-violet-500 px-5 text-sm font-semibold text-white shadow-lg shadow-violet-950/30 transition hover:-translate-y-0.5 hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
            disabled={form.formState.isSubmitting}
          >
            {form.formState.isSubmitting ? (
              <span className="submit-btn-loading">
                <Spinner />
                {mode === "create"
                  ? "Creating Subject..."
                  : "Updating Subject..."}
              </span>
            ) : mode === "create" ? (
              "Create Subject"
            ) : (
              "Update Subject"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
