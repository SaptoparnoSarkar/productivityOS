"use client";

import SubjectForm from "@/components/subjects/SubjectForm";
import { useRouter } from "next/navigation";

export default function SubjectCreatePage() {
  const router = useRouter();
  return (
    <main className="flex min-h-[calc(100vh-7rem)] items-center justify-center px-6 py-10">
      <SubjectForm mode="create" onSuccess={() => router.push("/dashboard/subjects")} />
    </main>
  );
}
