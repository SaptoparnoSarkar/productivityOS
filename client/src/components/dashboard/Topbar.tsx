"use client";

import { signout } from "@/lib/api/auth";
import { LogOut, Orbit } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ThemeSwitcher } from "@/components/theme/ThemeSwitcher";

export function Topbar() {
  const router = useRouter();

  async function handleSignout() {
    try {
      await signout();
      router.push("/signin");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Something went wrong",
      );
    }
  }

  return (
    <header className="sticky top-0 z-30 flex h-17 items-center justify-between border-b border-white/6 bg-[var(--th-bar,#0a0910)]/80 px-5 backdrop-blur-xl sm:px-8">
      <div className="flex items-center gap-3">
        <div className="grid size-8 place-items-center rounded-lg border border-white/[0.07] bg-white/[0.035] text-violet-300">
          <Orbit className="size-4" />
        </div>
        <div>
          <p className="text-sm font-medium text-white/75">Personal workspace</p>
          <p className="mt-0.5 text-[12px] text-white/25">
            Your progress, in one place
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-2 border-r border-white/[0.07] pr-4 text-[10px] text-white/35 sm:flex">
          {/* Prop */}
          <span className="size-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.55)]" />
          Synced
        </div>
        <ThemeSwitcher />
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-lg border border-white/8 bg-white/[0.035] px-3 py-2 text-xs font-medium text-white/55 transition hover:border-white/[0.14] hover:bg-white/[0.07] hover:text-white cursor-pointer"
          onClick={handleSignout}
        >
          <LogOut className="size-3.5" />
          <span className="hidden sm:inline">Sign out</span>
        </button>
      </div>
    </header>
  );
}
