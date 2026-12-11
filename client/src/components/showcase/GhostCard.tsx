import { LockKeyhole, Sparkles } from "lucide-react";


export function GhostCard() {
    return (
        <div className="min-h-[230px] w-[300px] shrink-0 flex flex-col items-center justify-center border border-dashed border-white/1.2 rounded-3xl px-7 text-center">
            <span className="relative grid size-14 place-items-center  border border-white/8 bg-white/2.5 rounded-2xl text-slate-500">
                <LockKeyhole className="size-5" />
                <Sparkles className="absolute -right-1 -top-1 size-3.5 text-violet-400/60" />
            </span>
            <p className="mt-5 text-sm font-semibold text-slate-300">Your next chapter</p>
            <p className="mt-2 text-xs leading-5 text-slate-600">
                Complete another subject to add its story to the case.
            </p>
        </div>
    )
}