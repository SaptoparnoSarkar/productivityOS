"use client";
import { MetricCard } from "./MetricCard";
import { SubjectWidget } from "./SubjectsWidget";
import { UpcomingMilestoneWidget } from "./RecentMilestoneWidget";
import { Widget } from "./Widget";
import { XpRankWidget } from "./XpRankWidget";
import { useEffect, useState } from "react";
import { Dashboard } from "@/types/dashboard";
import { dashboardMetric } from "@/lib/api/dashboard";
import { PomodoroWidget } from "./PomodoroWidget";
import WeaknessWidget from "./WeaknessWidget";
import ShowcaseWidget from "./ShowcaseWidget";
import {
  AlarmCheck,
  ArrowRight,
  BookOpen,
  CalendarRange,
  Clock,
  Flame,
  Layers3,
  Trophy,
  UnlinkIcon,
  Zap,
} from "lucide-react";
import { Greeting } from "./Greeting";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import HeatmapWidget from "./HeatmapWidget";

export default function DashboardShell() {
  const [metricValue, setMetricValue] = useState<Dashboard>({
    message: "",
    metrics: {
      totalSubjects: 0,
      activeMilestones: 0,
      completedDailies: 0,
      xpToday: 0,
    },
  });
  useEffect(() => {
    async function fetch() {
      const data = await dashboardMetric();
      setMetricValue(data);
    }
    fetch();
  }, []);

  const reducedMotion = useReducedMotion();

  return (

    <main className="mx-auto w-full lg:max-w-575 px-5 pb-12 pt-8 sm:px-8 lg:px-10">
      {/* Daily Command Center */}
      <section className="relative overflow-hidden rounded-3xl border border-violet-300/10 bg-[linear-gradient(120deg,rgba(124,58,237,0.15),color-mix(in_srgb,var(--color-white)_2.5%,transparent)_48%,color-mix(in_srgb,var(--color-white)_1.5%,transparent))] p-6 sm:p-8">
        <div className="absolute -right-16 -top-24 size-72 rounded-full bg-violet-500/10 blur-[80px]" />
        <div className="relative flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] text-violet-300/75">
              <span className="h-px w-7 bg-violet-400/50" />
              Daily Command Center
            </div>
            <h1 className="header-text">Hello, SOUL</h1>
            <h1 className="mt-5 text-3xl font-semibold text-white sm:text-4xl tracking-[-0.045em]">
              <Greeting />
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-white/40">
              Small, deliberate actions become visible progress. Keep your
              momentum moving today.
            </p>
          </div>
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <Link
              href="/dashboard/pomodoro"
              className="group inline-flex w-fit items-center gap-3 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-[var(--th-inverse,#0a0810)] transition hover:-translate-y-0.5 hover:bg-violet-100"
            >
              <span className="grid size-7 place-items-center rounded-lg bg-violet-500/10 text-violet-600">
                <Clock className="size-3.5" />
              </span>
              Start a focus session
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </motion.div>
        </div>

      </section>

      {/* End Daily Command Center */}

      {/* Live Metrics */}
      <section className="mt-8">
        <div className="mb-4 flex items-end justify-between">
          <div>
            <p className="text-sm font-medium text-white/80">Today at a glance</p>
            <p className="mt-1 text-xs text-white/25">
              Live metrics from your workspace
            </p>
          </div>
          <div className="hidden items-center gap-2 text-[10px] text-white/30 sm:flex">
            <Flame className="size-3.5 text-orange-300" />
            Consistency compounds
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            label="Total Subjects"
            value={metricValue.metrics.totalSubjects}
            text="Add your first Subject"
            isActive={metricValue.metrics.totalSubjects > 0}
            Icon={Layers3}
            tone="violet"
          />
          <MetricCard
            label="Active Milestones"
            value={metricValue.metrics.activeMilestones}
            text="Create your first Milestone"
            isActive={metricValue.metrics.activeMilestones > 0}
            Icon={AlarmCheck}
            tone="cyan"
          />
          <MetricCard
            label="Dailies Completed"
            value={metricValue.metrics.completedDailies}
            text="Earn XP by completing dailies"
            isActive={metricValue.metrics.completedDailies > 0}
            Icon={Flame}
            tone="emerald"
          />

          <MetricCard
            label="Today's XP"
            value={metricValue.metrics.xpToday}
            text="Get to work"
            isActive={metricValue.metrics.xpToday > 0}
            Icon={Zap}
            tone="amber"
          />
        </div>
      </section>
      {/* End Live Metrics */}

      {/* Widgets */}
      <section className="mt-10">
        <div className="mb-4">
          <p className="text-sm font-medium text-white/80">Your system</p>
          <p className="mt-1 text-xs text-white/25">
            Everything that keeps your progress connected
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          <Widget title="Subjects" icon={BookOpen} eyebrow="Areas you are building">
            <SubjectWidget />
          </Widget>

          <Widget title="Recent milestones" icon={AlarmCheck} eyebrow="Latest progress markers">
            <UpcomingMilestoneWidget />
          </Widget>

          <Widget title="XP & Rank" icon={Zap} eyebrow="Your growth trajectory">
            <XpRankWidget />
          </Widget>

          <Widget title="Heatmap" icon={CalendarRange} eyebrow="When you show up">
            <HeatmapWidget />
          </Widget>

          <Widget title="Active Weakness" icon={UnlinkIcon} eyebrow="What are you improving">
            <WeaknessWidget />
          </Widget>

          {/* <Widget title="Pomodoro" icon={Clock} eyebrow="Protect your attention">
            <PomodoroWidget />
          </Widget> */}


          <Widget title="Hall of Fame" icon={Trophy} eyebrow="Wins worth remembering">
            <ShowcaseWidget />
          </Widget>
        </div>
      </section>
      {/* End Widgets */}
    </main >
  );
}
// TODOs: Write subject-create.

