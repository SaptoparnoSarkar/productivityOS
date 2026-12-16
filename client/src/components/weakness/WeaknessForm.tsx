"use client";

import { createWeakness, updateWeakness } from "@/lib/api/weakness";
import {
  CreateWeaknessInput,
  createWeaknessSchema,
  updateWeaknessSchema,
} from "@/schemas/weakness.schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "../ui/field";
import { Subject } from "@/types/subject";
import { listSubjects } from "@/lib/api/subjects";
import { useRouter } from "next/navigation";
import Spinner from "../ui/spinner";
import { Input } from "../ui/input";
import { InputGroup, InputGroupAddon, InputGroupText, InputGroupTextarea } from "../ui/input-group";
import { Weakness } from "@/types/weakness";
import z from "zod";
import { useReducedMotion, motion } from "framer-motion";
import { Crosshair, Dumbbell, Shield, Sparkles, TimerReset, TrendingUp } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";


type Props =
  | { mode: "create"; onSuccess: () => void }
  | { mode: "edit"; weakness: Weakness; onSuccess: () => void };


export default function WeaknessForm(props: Props) {

  const { mode, onSuccess } = props;


  const router = useRouter();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loadingSubjects, setLoadingSubjects] = useState(true);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    async function fetchSubjects() {
      setLoadingSubjects(true);
      setError("");
      try {
        const data = await listSubjects();
        setSubjects(data);
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "An error occurred. Please try again.",
        );
      } finally {
        setLoadingSubjects(false);
      }
    }
    fetchSubjects();
  }, []);

  const defaultValues =
    mode === "edit" ? {
      title: props.weakness.title,
      description: props.weakness.description ?? undefined
    } : {
      title: "",
      description: "",
      subject_id: null
    }

  const schema = props.mode === "edit" ? updateWeaknessSchema : createWeaknessSchema;

  type FormInput = z.input<typeof schema>
  type FormOutput = z.output<typeof schema>

  const form = useForm<FormInput, unknown, FormOutput>({
    resolver: zodResolver(schema),
    defaultValues,
  });

  const reduceMotion = useReducedMotion();

  const [formError, setFormError] = useState<string>("");

  async function onSubmit(data: FormOutput) {
    setFormError("");
    try {
      if (mode === "create") {
        const result = await createWeakness(data as CreateWeaknessInput);
        router.push(`/dashboard/weakness/${result.id}`);
      } else {
        await updateWeakness(props.weakness.id, data)
      }
      onSuccess();
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "An error occurred. Please try again.",
      );
    }
  }

  if (loadingSubjects) return <div>Loading...</div>;
  if (error) return <div className="text-red-500">{error}</div>;

  return (
    <div className="relative isolate grid w-full max-w-6xl overflow-hidden rounded-[32px] border border-white/10 bg-[var(--th-panel,#0d0d14)] shadow-[0_32px_100px_rgba(0,0,0,0.45)] lg:grid-cols-[0.85fr_1.15fr]">
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-28 -z-10 size-80 rounded-full bg-rose-500/20 blur-3xl"
        animate={reduceMotion ? undefined : { x: [0, 48, 12, 0], y: [0, 24, 68, 0], scale: [1, 1.12, 0.96, 1] }}
        transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
      />

      <aside className="relative flex min-h-[640px] flex-col justify-between overflow-hidden border-b border-white/10 bg-white/2.5 p-8 sm:p-10 lg:border-b-0 lg:border-r">
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(color-mix(in_srgb,var(--color-white)_2.5%,transparent)_1px,transparent_1px),linear-gradient(90deg,color-mix(in_srgb,var(--color-white)_2.5%,transparent)_1px,transparent_1px)] bg-[size:36px_36px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />

        <div>
          <div className="mb-8 grid size-12 place-items-center rounded-2xl border border-rose-400/20 bg-rose-400/10 text-rose-300">
            <Shield className="size-5" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-rose-300/80">
            {mode === "create" ? "Name it to tame it" : "Refine your weak spot"}
          </p>
          <h1 className="mt-4 max-w-md text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            {mode === "create" ? "Turn a weak spot into your next win." : "Sharpen how you see this weakness."}
          </h1>
          <p className="mt-5 max-w-md text-base leading-7 text-slate-400">
            Every weakness you log becomes a target. Link it to a subject, attack it in focus sessions, and watch it turn into XP
          </p>
        </div>

        <div className="mt-12 space-y-3">
          {[
            { icon: Crosshair, text: "Pinpoint exactly where you struggle" },
            { icon: TimerReset, text: "Attack it with focused Pomodoro sessions" },
            { icon: TrendingUp, text: "Watch the weak spot turn into strength" },
          ].map(({ icon: Icon, text }, index) => (
            <div key={text} className="flex items-center gap-3 rounded-2xl border border-white/7 bg-black/15 p-3.5 text-sm text-slate-300">
              <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-white/6] text-violet-300">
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
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/4 px-3 py-1.5 text-xs font-medium text-slate-300">
            <Dumbbell className="size-3.5 text-rose-300" />
            {mode === "create" ? "New weakness" : "Weakness settings"}
          </div>
          <h2 className="text-3xl font-semibold tracking-tight text-white">
            {mode === "create" ? "Call it out" : "Update the details"}
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-400">
            {mode === "create"
              ? "Be honest and specific. A clear name and a few notes make it easier to fix."
              : "Refine the title or notes as your understanding of this weakness grows."}
          </p>
        </div>




        <form onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            <div className="flex flex-col gap-5">
              <Controller
                name="title"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name} className="text-sm font-medium text-slate-200">Weakness Title<span className="text-red-400">*</span></FieldLabel>
                    <Input
                      {...field}
                      id={field.name}
                      aria-invalid={fieldState.invalid}
                      placeholder="LLMS, AI, Time Management, etc"
                      autoComplete="off"
                      className="h-12 rounded-xl border-white/10 bg-white/[0.035] px-4 text-white focus-visible:border-rose-400/70 focus-visible:ring-rose-400/10"
                    />
                    {fieldState.invalid && (
                      <p className="text-red-500">{fieldState.error?.message}</p>
                    )}
                  </Field>
                )}
              />

              <Controller
                name="description"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name} className="text-sm font-medium text-slate-200">Description <span className="text-slate-400">(optional)</span></FieldLabel>
                    <InputGroup className="rounded-xl border-white/10 bg-white/[0.035] transition-colors has-[[data-slot=input-group-control]:focus-visible]:border-rose-400/70 has-[[data-slot=input-group-control]:focus-visible]:ring-rose-400/10">
                      <InputGroupTextarea
                        {...field}
                        id={field.name}
                        aria-invalid={fieldState.invalid}
                        placeholder='Enter description'
                        rows={6}
                        maxLength={300}
                        className="min-h-24 resize-none p-4 text-white "
                      />
                      <InputGroupAddon align="block-end" className="p-3">
                        <InputGroupText className={`tabular-nums text-xs transition-colors ${(field.value?.length || 0) === 300
                          ? "text-red-400 font-medium"
                          : (field.value?.length || 0) >= 280
                            ? "text-amber-400"
                            : "text-zinc-400"
                          }`}>
                          {field.value?.length || 0} / 300
                        </InputGroupText>
                      </InputGroupAddon>
                    </InputGroup>

                    {fieldState.invalid && (
                      <p className="text-red-500">{fieldState.error?.message}</p>
                    )}

                  </Field>
                )}
              />

              {mode === "create" && (
                <Controller
                  name="subject_id"
                  control={form.control}
                  render={({ field, fieldState }) => {

                    const pendingSubjects = subjects.filter((s) => s.status === "pending");

                    return (
                      <Field orientation="vertical" data-invalid={fieldState.invalid}>
                        <FieldLabel className="text-sm font-medium text-slate-200" htmlFor={field.name}>
                          Subject<span className="text-slate-400">(optional)</span>
                        </FieldLabel>

                        <Select
                          name={field.name}
                          value={field.value != null ? String(field.value) : ""}
                          onValueChange={(v) => field.onChange(v ? Number(v) : null)}
                          disabled={pendingSubjects.length === 0}
                        >
                          <SelectTrigger
                            id={field.name}
                            aria-invalid={fieldState.invalid}
                            onBlur={field.onBlur}
                            ref={field.ref}
                            className="h-12 w-full cursor-pointer rounded-xl border-white/10 bg-white/[0.035] px-4 text-zinc-100 focus:border-rose-400/70 focus:ring-2 focus:ring-rose-400/10"
                          >
                            <SelectValue
                              placeholder={pendingSubjects.length === 0 ? "No subjects available" : "Select Subject"}
                            />
                          </SelectTrigger>
                          <SelectContent
                            position="popper"
                            className="border-white/10 bg-[var(--th-raised,#1a1a24)] text-white cursor-pointer"
                          >
                            {pendingSubjects.map((subject) => (
                              <SelectItem
                                key={subject.id}
                                value={String(subject.id)}
                                className="hover:bg-red-500/20 cursor-pointer transition-colors"
                              >
                                {subject.title}
                              </SelectItem>
                            ))}
                          </SelectContent>
                          <FieldDescription className="text-zinc-400">
                            Link this weakness to a subject you're working on.
                          </FieldDescription>
                        </Select>
                        {fieldState.invalid && (
                          <p className="text-red-500">{fieldState.error?.message}</p>
                        )}
                      </Field>
                    )
                  }}
                />
              )}
            </div>
          </FieldGroup>
          {formError && <p className="text-red-500">{formError}</p>}
          <button
            type="submit"
            className="mt-8 inline=flex h-12 w-full items-center justify-center rounded-xl bg-rose-500 px-5 text-sm font-semibold text-white shadow-lg shadow-rose-950/30 transition hover:-translate-y-0.5 hover:bg-rose-400 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
            disabled={form.formState.isSubmitting}
          >
            {form.formState.isSubmitting ? (
              <span className="form-button-loading">
                <Spinner />
                Submitting...
              </span>
            ) : (
              "Submit"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
