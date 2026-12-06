"use client";

import SubjectForm from "@/components/subjects/SubjectForm";
import { getSubject } from "@/lib/api/subjects";
import { Subject } from "@/types/subject";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function EditSubjectPage() {
  const params = useParams();
  const id = Number(params.subjectId);
  const router = useRouter();

  const [subject, setSubject] = useState<Subject | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    if (Number.isNaN(id)) {
      setError("Invalid Subject Id");
      setLoading(false);
      return;
    }
    async function fetchSubject() {
      try {
        const data = await getSubject(id);
        setSubject(data.subject);
      } catch (error) {
        setError(
          error instanceof Error ? error.message : "Failed to load subject",
        );
      } finally {
        setLoading(false);
      }
    }
    fetchSubject();
  }, [id]);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;
  if (!subject) return <div>Subject not found.</div>;

  return (
    <main className="flex justify-center h-[80vh] items-center relative">
      <Link
        href={`/dashboard/subjects/${id}`}
        className="group inline-flex w-fit items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-white absolute top-30 left-170"
      >
        <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-0.5" />
        Go Back
      </Link>
      <SubjectForm
        mode="edit"
        subject={subject}
        onSuccess={() => router.push(`/dashboard/subjects/${id}`)}
      />
    </main>
  );
}
