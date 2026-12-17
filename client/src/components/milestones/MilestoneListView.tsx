import { Milestone } from "@/types/milestone";
import { AlarmClock, Hash, ListChecks } from "lucide-react";
import { WidgetList, WidgetRow } from "../dashboard/WidgetList";

type Props = {
  milestones: Milestone[];
};

export function MilestoneListView({ milestones }: Props) {
  if (milestones.length === 0)
    return (
      <div className="flex flex-col items-center justify-center h-full mb-10">
        <AlarmClock className="text-(--th-accent,#642ee2)" size={30} />
        < p className="mt-4 cursor-default text-white font-bold" > No milestones yet</p >
      </div >
    );
  return (
    <WidgetList>
      {milestones.map((m) => (
        <WidgetRow
          key={m.id}
          href={`/dashboard/subjects/${m.subject_id}/milestones/${m.id}`}
          icon={m.type === "checklist" ? ListChecks : Hash}
          tone="cyan"
          title={m.title}
          meta={<span className="capitalize">{m.type}</span>}
        />
      ))}
    </WidgetList>
  );
}
