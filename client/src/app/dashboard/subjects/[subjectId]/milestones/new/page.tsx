"use client";

import { ChecklistForm } from "@/components/checklist/ChecklistForm";
import {
  CounterForm,
} from "@/components/counter/CounterForm";
import MilestoneForm from "@/components/milestones/MilestoneForm";
import { createMilestone } from "@/lib/api/milestones";
import { ChecklistFormOutput } from "@/schemas/checklist.schema";
import { CounterSchemaOutput } from "@/schemas/counter.schema";
import { CreateMilestoneInput, milestoneCreationSchema } from "@/schemas/milestone.schema";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";

//Renders <MilestoneForm onSuccess={setCreatedMilestone} /> when null. Renders <CounterForm /> or <ChecklistForm /> when set.

export default function NewMilestonePage() {
  const params = useParams();
  const subjectId = Number(params.subjectId);
  const router = useRouter();
  const [milestoneDraft, setMilestoneDraft] = useState<CreateMilestoneInput | null>(null);
  const [formError, setFormError] = useState<string>("");


  //Handles second stage form submission for checklist milestones.
  async function handleChecklistSubmit(values: ChecklistFormOutput) {
    if (!milestoneDraft || milestoneDraft.type !== "checklist") return;
    setFormError("");
    try {
      const payload = milestoneCreationSchema.parse({
        milestone: milestoneDraft,
        setup: values
      })
      const milestone = await createMilestone(subjectId, payload)
      router.push(`/dashboard/subjects/${subjectId}/milestones/${milestone.id}`)
    } catch (error) {
      if (error instanceof Error) {
        setFormError(error.message);
      } else {
        setFormError("An error occurred. Please try again.");
      }
    }
  }
  //Handles second stage form submission for counter milestones.
  async function handleCounterSubmit(values: CounterSchemaOutput) {
    if (!milestoneDraft || milestoneDraft.type !== "counter") return;
    setFormError("");
    try {
      const payload = milestoneCreationSchema.parse({
        milestone: milestoneDraft,
        setup: values
      })
      const milestone = await createMilestone(subjectId, payload)
      router.push(`/dashboard/subjects/${subjectId}/milestones/${milestone.id}`)
    } catch (error) {
      if (error instanceof Error) {
        setFormError(error.message);
      } else {
        setFormError("An error occurred. Please try again.");
      }
    }
  }

  return (
    <main className="flex min-h-[calc(100vh-7rem)] items-center justify-center px-6 py-10">
      {formError && <p className="fixed right-6 top-24 z-50 rounded-xl border border-red-400/20 bg-red-950/90 px-4 py-3 text-sm text-red-300 shadow-xl">{formError}</p>}

      <div className="flex w-full max-w-6xl flex-col gap-4 mx-auto">
        <Link
          href={`/dashboard/subjects/${subjectId}`}
          className="group inline-flex w-fit items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-white"
        >
          <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-0.5" />
          Go Back
        </Link>
        {milestoneDraft === null ? (
          //If no milestone is created yet, render the milestone form.
          <MilestoneForm mode="create" subjectId={subjectId} onNext={setMilestoneDraft} />
        ) : milestoneDraft.type === "checklist" ? (
          //If the milestone type is a checklist, render the checklist form.
          <ChecklistForm onSubmit={handleChecklistSubmit} onBack={() => setMilestoneDraft(null)} />
        ) : (
          //If the milestone type is a counter, render the counter form.
          <CounterForm mode="create" onSubmit={handleCounterSubmit} unit={milestoneDraft.daily_minimum_unit || ""} onBack={() => setMilestoneDraft(null)} />
        )}
      </div>
    </main>
  );
}
