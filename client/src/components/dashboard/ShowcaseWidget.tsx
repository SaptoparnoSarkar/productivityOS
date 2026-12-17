"use client";
import { listShowcase } from "@/lib/api/showcase";
import { Showcase } from "@/types/showcase";
import { Trophy } from "lucide-react";
import { WidgetList, WidgetRow } from "./WidgetList";
import { useEffect, useState } from "react";

export default function ShowcaseWidget() {
  const [showcase, setShowcase] = useState<Showcase[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    async function fetch() {
      try {
        const data = await listShowcase();
        setShowcase(data);
      } catch (error) {
        setError(
          error instanceof Error ? error.message : "Something went wrong",
        );
      } finally {
        setLoading(false);
      }
    }
    fetch();
  }, []);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>{error}</div>;
  if (showcase?.length === 0 || showcase === null)
    return (
      <div className="flex flex-col items-center justify-center h-35">
        <Trophy className="text-[var(--th-accent,#642ee2)]" size={30} />
        <p className="mt-4 cursor-default text-white font-bold">No showcases yet</p>
      </div>
    );

  return (
    <WidgetList>
      {showcase.map((s) => (
        <WidgetRow
          key={s.id}
          href={s.subject_id === null ? "/dashboard/showcase" : `/dashboard/subjects/${s.subject_id}`}
          icon={Trophy}
          tone="amber"
          title={s.subject_title}
          meta={`${s.total_xp.toLocaleString()} XP`}
        />
      ))}
    </WidgetList>
  );
}
