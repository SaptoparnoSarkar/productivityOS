import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";


export function GhostCard() {
    const router = useRouter();
    return (
        <div
            className="flex flex-col relative min-h-80 p-5 border border-dashed cursor-pointer border-white/10 bg-white/1.5 overflow-hidden rounded-2xl transition-all duration-300 hover:-translate-y-0.5 hover:border-rose-400/25 hover:bg-rose-400/2.5 "
            aria-hidden="true"
            onClick={() => router.push(`/dashboard/weakness/new`)}
        >
            <div className="flex flex-col items-center justify-center text-center h-full text-white">
                <span className="grid size-11 place-items-center rounded-2xl border border-rose-400/20 bg-rose-400/10 text-rose-300">
                    <Plus className="size-5" />
                </span>
                <p className="mt-4 text-lg font-semibold">Log a new weakness</p>
                <p className="mt-2 max-w-xs text-sm leading-6 text-slate-600">Name the friction so you can start working through it.</p>
            </div>
        </div>
    );
}

