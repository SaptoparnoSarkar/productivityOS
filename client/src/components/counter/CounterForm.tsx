import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { Field, FieldGroup, FieldLabel } from "../ui/field";
import Spinner from "../ui/spinner";
import { Input } from "../ui/input";
import { createCounterSchema, CounterSchemaInput, CounterSchemaOutput } from "@/schemas/counter.schema";
import { MilestoneFormShell } from "../milestones/MilestoneFormShell";
import { Check } from "lucide-react";


type Props =
    | { mode: 'create'; onSubmit: (values: CounterSchemaOutput) => void | Promise<void>; unit?: string; onBack?: () => void }
    | {
        mode: 'edit';
        defaultValues: CounterSchemaOutput;
        onSubmit: (values: CounterSchemaOutput) => void | Promise<void>;
    };

export function CounterForm(props: Props) {
    const { onSubmit, mode } = props;

    const initialValues = mode === 'edit' ? (props.defaultValues) : undefined;

    const form = useForm<CounterSchemaInput, unknown, CounterSchemaOutput>({
        resolver: zodResolver(createCounterSchema),
        defaultValues: initialValues
            ? { target_value: initialValues.target_value, unit: initialValues.unit }
            : { target_value: 100, unit: props.mode === 'create' ? props.unit : "" },
    });

    return (
        <MilestoneFormShell
            step={2}
            mode={mode}
            heading={mode === "edit" ? "Update the counter" : "Set the finish line"}
            description={mode === "edit"
                ? "Adjust the target or measurement used by this milestone."
                : "Choose the total value that will mark this milestone complete."}
            onBack={mode === "create" ? props.onBack : undefined}
        >
            <form onSubmit={form.handleSubmit(onSubmit)}>

                <FieldGroup>
                    <div className="flex flex-col gap-5">
                        <>
                            <Controller
                                name='target_value'
                                control={form.control}
                                render={({ field, fieldState }) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel className="text-sm font-medium text-slate-200" htmlFor={field.name}>Target {<span className="text-red-400">*</span>} </FieldLabel>
                                        <Input
                                            {...field}
                                            id={field.name}
                                            value={(field.value as number | undefined) ?? ""}
                                            aria-invalid={fieldState.invalid}
                                            placeholder="100"
                                            autoComplete="off"
                                            type="number"
                                            className="h-12 rounded-xl border-white/10 bg-white/[0.035] px-4 text-white focus-visible:border-amber-400/70 focus-visible:ring-amber-400/10"
                                        />
                                        {fieldState.invalid && (
                                            <p className="form-error">{fieldState.error?.message}</p>
                                        )}
                                    </Field>
                                )}
                            />

                            <Controller
                                name='unit'
                                control={form.control}
                                render={({ field, fieldState }) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel className="text-sm font-medium text-slate-200" htmlFor={field.name}>Unit {<span className="text-red-400">*</span>} </FieldLabel>
                                        <Input
                                            {...field}
                                            id={field.name}
                                            aria-invalid={fieldState.invalid}
                                            placeholder="e.g pages, problems, hours"
                                            autoComplete="off"
                                            disabled={props.mode === "create" && props.unit !== ""}
                                            className="h-12 rounded-xl border-white/10 bg-white/[0.035] px-4 text-white placeholder:text-slate-600 focus-visible:border-amber-400/70 focus-visible:ring-amber-400/10 disabled:opacity-70"
                                        />
                                        {fieldState.invalid && (
                                            <p className="form-error">{fieldState.error?.message}</p>
                                        )}
                                    </Field>
                                )}
                            />
                        </>

                    </div>
                </FieldGroup>

                <div className="mt-6 rounded-2xl border border-white/[0.07] bg-white/2.5 p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">Completion rule</p>
                    <p className="mt-2 text-sm leading-6 text-slate-300">
                        This milestone completes when the counter reaches the target above.
                    </p>
                </div>

                <button type="submit" className="mt-8 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 text-sm font-semibold text-white shadow-lg shadow-amber-950/20 transition hover:-translate-y-0.5 hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-50" disabled={form.formState.isSubmitting}>
                    {form.formState.isSubmitting ? (
                        <span className="submit-btn-loading"><Spinner />Saving...</span>
                    ) : (
                        <>
                            <Check className="size-4" />
                            {props.mode === 'edit' ? 'Save changes' : 'Create milestone'}
                        </>
                    )}
                </button>
            </form>
        </MilestoneFormShell>
    )
}