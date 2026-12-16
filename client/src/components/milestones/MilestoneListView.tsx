import { Milestone } from "@/types/milestone";
import { AlarmClock } from "lucide-react";
import Link from "next/link";

type Props = {
  milestones: Milestone[];
};

export function MilestoneListView({ milestones }: Props) {
  if (milestones.length === 0)
    return (
      <div className="flex flex-col items-center justify-center h-full mb-10">
        <AlarmClock className="text-[var(--th-accent,#642ee2)]" size={30} />
        < p className="mt-4 cursor-default text-white font-bold" > No milestones yet</p >
      </div >
    );
  return (
    <ul className="flex flex-col gap-3 mt-2 whitespace-nowrap">
      {milestones.map((m) => (
        <li
          key={m.id}
          className="border-l-4 border-purple-500 pl-2.5 ml-2 hover:border-purple-700/90 cursor-pointer transition-all duration-300 text-white font-bold"
        >
          <Link
            href={`/dashboard/subjects/${m.subject_id}/milestones/${m.id}`}
            className="flex justify-between w-full"
          >
            <p>{m.title}</p>
            <p className="text-muted-foreground">{m.type}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}


