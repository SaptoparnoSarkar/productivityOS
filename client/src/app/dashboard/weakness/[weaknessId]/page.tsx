"use client";

import { Textarea } from "@/components/ui/textarea";
import { WeaknessNoteCard } from "@/components/weakness/WeaknessNoteCard";
import { listSubjects } from "@/lib/api/subjects";
import { createWeaknessNote, getWeaknessById, listWeaknessNotes, resolveWeakness } from "@/lib/api/weakness";
import { cn } from "@/lib/utils";
import { Subject } from "@/types/subject";
import { Weakness, WeaknessNote } from "@/types/weakness";
import { ArrowLeft, BookOpen, CalendarDays, CheckCircle, CheckCircle2, Dot, FileText, Loader2, MoveRight, NotebookPen, Pencil, Send, ShieldAlert, Waypoints } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { motion, useReducedMotion } from "framer-motion";

export default function WeaknessDetailPage() {
  const param = useParams();
  const id = Number(param.weaknessId);

  const [weakness, setWeakness] = useState<Weakness | null>(null);
  const [weaknessNotes, setWeaknessNotes] = useState<WeaknessNote[]>([]);
  const [subjects, setSubjects] = useState<Subject[] | null>(null);
  const [adding, setAdding] = useState(false);
  const [resolving, setResolving] = useState(false);
  const [note, setNote] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");

  const router = useRouter();
  const reduceMotion = useReducedMotion();


  const load = useCallback(async () => {
    setError("");
    try {
      const [weaknessData, notesData, subjectData] = await Promise.all([
        getWeaknessById(id),
        listWeaknessNotes(id),
        listSubjects()
      ])
      setWeakness(weaknessData);
      setWeaknessNotes(notesData);
      setSubjects(subjectData);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Failed to load weakness",
      );
    } finally {
      setLoading(false);
    }
  }, [id])

  useEffect(() => {
    load()
  }, [load]);


  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!note.trim()) return;

    setAdding(true);
    try {
      await createWeaknessNote(id, { content: note })
      setNote("");
      load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to create a note.")
    } finally {
      setAdding(false);
    }
  }

  async function handleResolve(weaknessId: number) {
    setResolving(true);
    try {
      await resolveWeakness(weaknessId);
      toast.success("Weakness resolved successfully");
      router.push("/dashboard/weakness")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setResolving(false);
    }
  }

  if (loading) {
    return (
      <main className="mx-auto w-full max-w-7xl px-6 py-8">
        <div className="h-72 animate-pulse rounded-[30px] border border-white/[0.07] bg-white/2.5" />
        <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_380px]">
          <div className="h-96 animate-pulse rounded-[26px] bg-white/2.5" />
          <div className="h-80 animate-pulse rounded-[26px] bg-white/2.5" />
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="mx-auto grid min-h-[60vh] w-full max-w-7xl place-items-center px-6 py-8">
        <div className="max-w-md rounded-2xl border border-red-400/20 bg-red-400/[0.07] p-6 text-center">
          <p className="font-semibold text-red-300">This weakness could not be loaded</p>
          <p className="mt-2 text-sm text-slate-500">{error}</p>
        </div>
      </main>
    );
  }
  if (!weakness) return <div className="text-white w-fill h-[80vh] flex items-center justify-center">Weakness not found</div>;
  const isResolved = weakness.status === "resolved";
  const subjectName = weakness.subject_id ? subjects?.find((subject) => subject.id === weakness.subject_id)?.title ?? "Unknown Subject" : "No Subject";


  return (
    <main className="mx-auto flex flex-col w-full max-w-7xl gap-6 px-6 py-8 ">
      <Link href={"/dashboard/weakness"}
        className="group inline-flex w-fit items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-white">
        <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-0.5" />
        Back to weakness items
      </Link>

      <section className="relative overflow-hidden rounded-[30px] border border-white/10 bg-[var(--th-card,#111118)] p-7 shadow-2xl shadow-black/20 sm:p-9">
        <div aria-hidden="true" className="absolute -right-24 -top-36 size-96 rounded-full bg-rose-500/12 blur-3xl" />
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_0%_0%,color-mix(in_srgb,var(--color-white)_4.5%,transparent),transparent_38%)]" />

        <div className="relative flex flex-col gap-7 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase text-rose-300/80">Improvement Journal</span>
              <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium',
                isResolved ? "bg-emerald-400/10 text-emerald-300" : "bg-rose-400/10 text-rose-300"
              )}>
                {isResolved ? <CheckCircle2 className="size-3" /> : <ShieldAlert className="size-3" />}
                {isResolved ? "Resolved" : "Active"}
              </span>
            </div>

            <h1 className="mt-4 text-4xl text-white tracking-tight font-semibold">
              {weakness.title}
            </h1>
            <p className="mt-5 max-w-2xl text-slate-400 leading-7 ">
              {weakness.description || "No description yet. Add context so each journal entry stays connected to the pattern you are working with."}
            </p>

            <div className="mt-7 flex flex-wrap gap-2 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5 bg-white/4 px-2.5 py-1.5 rounded-lg">
                <BookOpen className="size-3.5" />{subjectName}
              </span>

              <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-white/4 rounded-lg">
                <CalendarDays className="size-3.5" />
                Created {new Date(weakness.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
              </span>

              <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-white/4 rounded-lg">
                <FileText className="size-3.5" />{weaknessNotes.length} {weaknessNotes.length === 1 ? "note" : "notes"}
              </span>
            </div>
          </div>

          <div className="flex gap-2  ">
            {!isResolved && (
              <Link
                href={`/dashboard/weakness/${id}/edit`}
                className="grid size-10 place-items-center border cursor-pointer border-white/10 bg-white/5 rounded-xl text-slate-300 transition hover:border-rose-400/30 hover:bg-rose-400/10 hover:text-rose-300"
              >
                <Pencil className='size-4' />
              </Link>
            )}
            {!isResolved && (
              <button
                type="button"
                onClick={() => handleResolve(weakness.id)}
                disabled={resolving}
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-emerald-500 px-4 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {resolving ? <Loader2 className="size-4 animate-spin" /> : <CheckCircle2 className="size-4" />}
                Mark resolved
              </button>
            )}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_380px] gap-6">
        <section className="rounded-[26px] border border-white/8 bg-[var(--th-card,#111118)] p-6 sm:p-8">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Waypoints className="size-4 text-rose-300" />
                <h2 className="text-xl font-semibold text-white">Reflection timeline</h2>
              </div>
              <p className="mt-1 text-sm text-slate-500">What you tried, what changed, and what you learned.</p>
            </div>
            <span className="rounded-lg bg-white/5 px-2.5 py-1 text-xs text-slate-500" >{weaknessNotes.length}</span>
          </div>

          {weaknessNotes.length === 0 ? (
            <div className="mt-8 flex min-h-80 flex-col items-center justify-center border border-dashed rounded-2xl px-6 border-white/10 bg-white/1.5 text-center">
              <span className="grid size-14 bg-rose-400/10 border border-rose-400/20 rounded-2xl place-items-center text-rose-300">
                <NotebookPen className="size-6" />
              </span>
              <h3 className="mt-5 text-xl font-semibold text-white">
                Your first entry starts the timeline
              </h3>
              <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                Write down what you noticed, the experiment you tried & the result you remember.
              </p>
            </div>
          ) : (
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, translateX: 80 }}
              animate={{ opacity: 100, translateX: 0, }}
              className="relative mt-8 space-y-5 before:absolute before:bottom-6 before:left-[7px] before:top-6 before:2-px before:bg-white/8 ">
              {weaknessNotes.map((entry) => (
                <div key={entry.id} className="relative pl-8">
                  <span aria-hidden="true" className="absolute left-0 top-6 size-3.5 rounded-full border-2 border-[var(--th-card,#111118)] bg-rose-400 ring-4 ring-rose-400/10" />
                  <WeaknessNoteCard createdAt={entry.created_at} content={entry.content} />
                </div>
              ))}
            </motion.div>
          )}
        </section>

        <aside className="self-start xl:sticky xl:top-6">
          {isResolved ? (
            <div>
              <span>
                <CheckCircle2 className="size-5" />
              </span>
            </div>
          ) : (
            <div className="border border-white/8 rounded-[26px] bg-[var(--th-card,#111118)] p-6">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-xl bg-rose-400/10 text-rose-300">
                  <NotebookPen className="size-4" />
                </span>
                <div>
                  <h2 className="font-semibold text-white">Add a reflection</h2>
                  <p className="mt-0.5 text-xs text-slate-600">Short and honest beats perfect.</p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="mt-5">
                <Textarea
                  rows={9}
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder="What did you notice, try, or learn today?"
                  disabled={adding}
                  className="w-full resize-none rounded-xl border border-white/10 bg-white/3.5 p-4 text-sm leading-6 text-white outline-none transition placeholder:text-slate-600 focus:border-rose-400/60 focus:ring-2 focus:ring-rose-400/10 disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={adding || note.trim() === ""}
                  className="mt-3 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-rose-500 px-4 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-rose-400 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0"
                >
                  {adding ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
                  {adding ? "Saving reflection..." : "Save reflection"}
                </button>
              </form>
            </div>
          )}
        </aside>
      </div>
    </main>
  )
}


