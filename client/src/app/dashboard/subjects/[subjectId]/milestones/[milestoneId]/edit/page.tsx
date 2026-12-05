"use client";
import MilestoneForm from "@/components/milestones/MilestoneForm";
import { getMilestone } from "@/lib/api/milestones";
import { GoalVersion, Milestone } from "@/types/milestone";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function EditMilestonePage() {
  const params = useParams();
  const subjectId = Number(params.subjectId);
  const milestoneId = Number(params.milestoneId);
  const router = useRouter();

  const [milestone, setMilestone] = useState<Milestone | null>(null);
  const [pendingGoals, setPendingGoals] = useState<GoalVersion | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    if (Number.isNaN(subjectId) || Number.isNaN(milestoneId)) {
      setError("Invalid Subject ID or Milestone ID");
      setLoading(false);
      return;
    }

    async function fetchMilestone() {
      try {
        const data = await getMilestone(milestoneId);
        setMilestone(data.milestone);
        setPendingGoals(data.pendingGoals);
      } catch (error) {
        setError(
          error instanceof Error ? error.message : "Failed to load milestone",
        );
      } finally {
        setLoading(false);
      }
    }
    fetchMilestone();
  }, [subjectId, milestoneId]);



  if (loading) return <div>Loading...</div>;
  if (error) return <div className="render-error">Error: {error}</div>;
  if (!milestone) return <div>Milestone not found</div>;

  return (
    <main className="flex justify-center h-[80vh] items-center">
      <div className="flex w-full max-w-6xl flex-col gap-4 mx-auto">
        <Link
          href={`/dashboard/subjects/${subjectId}/milestones/${milestoneId}`}
          className="group inline-flex w-fit items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-white"
        >
          <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-0.5" />
          Go Back
        </Link>
        <MilestoneForm
          mode="edit"
          subjectId={subjectId}
          milestone={milestone}
          pendingGoals={pendingGoals}
          onSuccess={() => router.push(`/dashboard/subjects/${subjectId}/milestones/${milestoneId}`)}
        />
      </div>
    </main>
  );
}

