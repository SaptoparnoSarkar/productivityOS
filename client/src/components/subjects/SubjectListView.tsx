import { Subject } from "@/types/subject";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import { WidgetList, WidgetRow } from "../dashboard/WidgetList";

export function SubjectListView({ subjects }: { subjects: Subject[] }) {
  if (!subjects || subjects.length === 0)
    return (
      <div className="flex flex-col items-center justify-center gap-5">
        <p className="text-white font-bold cursor-default">No subjects yet</p>
        <Link href={"/dashboard/subjects/new"} className="btn-primary">
          + Add Subject
        </Link>
      </div>
    );

  return (
    <WidgetList>
      {subjects.map((s) => (
        <WidgetRow
          key={s.id}
          href={`/dashboard/subjects/${s.id}`}
          icon={BookOpen}
          tone="violet"
          title={s.title}
          meta={s.due_date ? `Due ${s.due_date.split("T")[0]}` : "No due date"}
        />
      ))}
    </WidgetList>
  );
}
