"use client";

import { getChecklistTarget, setChecklistTarget } from "@/lib/api/checklist";
import {
  createChecklistItem,
  deleteChecklistItem,
  listChecklistItems,
  updateChecklistItem,
} from "@/lib/api/checklistItems";
import { ChecklistItem } from "@/types/checklistItem";
import { Check, Pencil, Plus, Trash } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { motion } from 'framer-motion';
import { cn } from "@/lib/utils";

type Props = {
  milestoneId: number;
};

export default function ChecklistItemsList({ milestoneId }: Props) {
  const [items, setItems] = useState<ChecklistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [inputError, setInputError] = useState<string>("");

  //Target and Target Edit
  const [target, setTarget] = useState<number | null>(null);
  const [editingTarget, setEditingTarget] = useState(false);
  const [targetInput, setTargetInput] = useState<number>(1);

  //Input for the inline "add item"
  const [newLabel, setNewLabel] = useState("");
  const [adding, setAdding] = useState(false);

  //For editing Label
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editLabel, setEditLabel] = useState("");

  const loadItems = useCallback(async () => {
    try {
      const data = await listChecklistItems(milestoneId);
      setItems(data);
      const target = await getChecklistTarget(milestoneId);
      setTarget(target.target_count);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Failed to Load");
    } finally {
      setLoading(false);
    }
  }, [milestoneId]);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  // useEffect(() => {
  //   if (inputError) {
  //     const timer = setTimeout(() => {
  //       setInputError("");
  //     }, 3000);
  //     return () => clearTimeout(timer);
  //   }
  // }, [inputError]);

  //For toggling the checkbox
  async function handleToggle(item: ChecklistItem) {
    try {
      await updateChecklistItem(item.id, milestoneId, {
        is_done: !item.is_done,
      });
      await loadItems();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Failed to update");
    }
  }

  //Add Handler - create, clear input, refetch
  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const label = newLabel.trim();
    if (!label) return setInputError("Please enter a label");
    setAdding(true);
    try {
      await createChecklistItem(milestoneId, { label: label });
      setNewLabel("");
      setInputError("");
      await loadItems();
    } catch (error) {
      setInputError(error instanceof Error ? error.message : "Failed to add item");
    } finally {
      setAdding(false);
    }
  }

  //Save Handler for Editing Checklist Items
  async function handleSaveLabel(itemId: number) {
    const label = editLabel.trim();
    if (!label) return setInputError("Please enter a label");
    try {
      await updateChecklistItem(itemId, milestoneId, { label });
      setEditingId(null);
      setInputError("");
      await loadItems();
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Failed to update label",
      );
    }
  }

  //Save Handler for Editing Checklist Target
  async function handleSaveTarget() {
    try {
      await setChecklistTarget(milestoneId, { target_count: targetInput });
      setEditingTarget(false);
      setInputError("");
      await loadItems();
    } catch (error) {
      setInputError(
        error instanceof Error ? error.message : "Failed to update target",
      );
    }
  }

  //Delete Handler
  async function handleDelete(itemId: number) {
    if (!confirm("Delete this item?")) return;
    try {
      await deleteChecklistItem(itemId, milestoneId);
      await loadItems();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Failed to delete");
    }
  }
  //Count of done checklist items
  const doneCount = items.filter((i) => i.is_done).length;
  const isComplete = target !== null && doneCount >= target;

  const progressPercent = target ? Math.min(100, Math.round((doneCount / target) * 100)) : 0;

  if (loading) return <div>Loading...</div>;
  if (error) return <div className="text-red-500">{error}</div>;

  return (
    <section className="w-full">

      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Progress</p>
          <div className="mt-3 flex items-baseline gap-3">
            <span className="text-7xl font-semibold tabular-nums tracking-tight text-white">{doneCount}</span>
            <span className="text-3xl font-medium tabular-nums text-slate-600">/ {target}</span>
          </div>
          <p className="mt-2 text-sm text-slate-500">items completed</p>
        </div>

        <div className="flex flex-col items-end gap-3">
          <span className={cn("rounded-full px-3 py-1 text-sm font-semibold tabular-nums", isComplete ? "bg-emerald-400/10 text-emerald-300" : "bg-white/[0.06] text-slate-300")}>
            {isComplete ? "Complete" : `${progressPercent}%`}
          </span>
          {!editingTarget && (
            <button type="button" onClick={() => { setEditingTarget(true); setTargetInput(target || 1); }} className="inline-flex cursor-pointer items-center gap-1.5 text-sm text-slate-500 transition hover:text-white">
              <Pencil className="size-3.5" /> Edit target
            </button>
          )}
        </div>
      </div>

      {editingTarget && (
        <div className="mt-6 rounded-2xl border border-white/10 bg-white/3 p-4">
          <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto]">
            <input type="number" min={1} max={100} value={targetInput} aria-label="Target count" onChange={(e) => setTargetInput(Number(e.target.value))} className="h-11 rounded-xl border border-white/10 bg-white/[0.035] px-3 text-white outline-none transition focus:border-amber-400/70 focus:ring-2 focus:ring-amber-400/10" />
            <button type="button" onClick={handleSaveTarget} className="h-11 cursor-pointer rounded-xl bg-amber-500 px-5 text-sm font-semibold text-white transition hover:bg-amber-400">Save</button>
            <button type="button" onClick={() => setEditingTarget(false)} className="h-11 cursor-pointer rounded-xl border border-white/10 bg-white/4 px-5 text-sm text-slate-300 transition hover:bg-white/[0.08]">Cancel</button>
          </div>
          {inputError && <p className="mt-3 text-sm text-red-400">{inputError}</p>}
        </div>
      )}

      <div className="mt-8 h-3 overflow-hidden rounded-full bg-white/[0.07]">
        <motion.div
          className={cn("h-full rounded-full", isComplete ? "bg-gradient-to-r from-emerald-500 to-emerald-300" : "bg-gradient-to-r from-amber-500 to-violet-400")}
          initial={false}
          animate={{ width: `${progressPercent}%` }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        />
      </div>

      <div className="mt-8 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-300">Checklist</h3>
        <span className="text-xs text-slate-600">{items.length} {items.length === 1 ? "item" : "items"}</span>
      </div>

      {items.length === 0 ? (
        <p className="mt-3 rounded-2xl border border-dashed border-white/10 px-4 py-8 text-center text-sm text-slate-500">No items yet. Add your first one below.</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {items.map((item) => (
            <li key={item.id}>
              {editingId === item.id ? (
                //EDIT MODE
                <div className="grid gap-2 sm:grid-cols-[1fr_auto_auto]">
                  <input
                    className="h-11 rounded-xl border border-white/10 bg-white/[0.035] px-3 text-white outline-none transition focus:border-amber-400/70 focus:ring-2 focus:ring-amber-400/10"
                    value={editLabel}
                    aria-label="Item label"
                    onChange={(e) => setEditLabel(e.target.value)}
                  />
                  <button type="button" onClick={() => handleSaveLabel(item.id)} className="h-11 cursor-pointer rounded-xl bg-amber-500 px-5 text-sm font-semibold text-white transition hover:bg-amber-400">
                    Save
                  </button>
                  <button type="button" onClick={() => setEditingId(null)} className="h-11 cursor-pointer rounded-xl border border-white/10 bg-white/4 px-5 text-sm text-slate-300 transition hover:bg-white/8">
                    Cancel
                  </button>
                </div>
              ) : (
                //NORMAL MODE
                <div className={cn("group flex items-center justify-between gap-3 rounded-xl border px-4 py-3 transition", item.is_done ? "border-emerald-400/15 bg-emerald-400/4" : "border-white/[0.07] bg-white/2.5 hover:border-white/15")}>
                  <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3">
                    <input
                      type="checkbox"
                      checked={item.is_done}
                      onChange={() => handleToggle(item)}
                      className="peer sr-only"
                    />
                    <span className={cn("grid size-5 shrink-0 place-items-center rounded-md border transition peer-focus-visible:ring-2 peer-focus-visible:ring-amber-400/50", item.is_done ? "border-emerald-400 bg-emerald-400 text-[#0d0d14]" : "border-white/20 text-transparent")}>
                      <Check className="size-3.5" strokeWidth={3} />
                    </span>
                    <span className={cn("truncate text-sm", item.is_done ? "text-slate-500 line-through" : "text-slate-200")}>{item.label}</span>
                  </label>
                  <div className="flex gap-1 opacity-60 transition group-hover:opacity-100">
                    <button
                      type="button"
                      aria-label="Edit item"
                      onClick={() => {
                        setEditingId(item.id);
                        setEditLabel(item.label);
                      }}
                      className="grid size-8 cursor-pointer place-items-center rounded-lg text-slate-500 transition hover:bg-white/6 hover:text-white"
                    >
                      <Pencil className="size-4" />
                    </button>
                    <button type="button" aria-label="Delete item" onClick={() => handleDelete(item.id)} className="grid size-8 cursor-pointer place-items-center rounded-lg text-slate-500 transition hover:bg-red-400/10 hover:text-red-300">
                      <Trash className="size-4" />
                    </button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={handleAdd} className="mt-4">
        <div className="flex gap-2">
          <input type="text" value={newLabel} onChange={(e) => setNewLabel(e.target.value)} placeholder="Add a new item" disabled={adding} className="h-12 min-w-0 flex-1 rounded-xl border border-white/10 bg-white/[0.035] px-4 text-white outline-none transition placeholder:text-slate-600 focus:border-amber-400/70 focus:ring-2 focus:ring-amber-400/10" />
          <button type="submit" disabled={adding || newLabel.trim() === ""} className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-xl bg-amber-500 px-5 text-sm font-semibold text-white transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-40">
            <Plus className="size-4" />
            {adding ? "Adding..." : "Add"}
          </button>
        </div>
        {!editingTarget && inputError && <p className="mt-2 text-sm text-red-400">{inputError}</p>}
      </form>
    </section>
  );
}
