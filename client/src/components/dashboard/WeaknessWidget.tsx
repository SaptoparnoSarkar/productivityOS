import { recentWeaknesses } from "@/lib/api/weakness";
import { Weakness } from "@/types/weakness";
import { CircleAlert, UnlinkIcon } from "lucide-react";
import { format } from "date-fns";
import { WidgetList, WidgetRow } from "./WidgetList";
import { useEffect, useState } from "react";

export default function WeaknessWidget() {
  const [weakness, setWeakness] = useState<Weakness[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    async function fetchWeakness() {
      try {
        const data = await recentWeaknesses();
        setWeakness(data);
      } catch (error) {
        setError(
          error instanceof Error ? error.message : "Something went wrong",
        );
      } finally {
        setLoading(false);
      }
    }
    fetchWeakness();
  }, []);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>{error}</div>;
  if (!weakness || weakness?.length === 0) return (

    <div className="flex flex-col items-center justify-center h-35">
      <UnlinkIcon className="text-[var(--th-accent,#642ee2)]" size={30} />
      <p className="text-white font-bold mt-4 cursor-default">No active weakness</p>
    </div>
  )

  return (
    <WidgetList>
      {weakness.map((w) => (
        <WidgetRow
          key={w.id}
          href={`/dashboard/weakness/${w.id}`}
          icon={CircleAlert}
          tone="rose"
          title={w.title}
          meta={format(new Date(w.created_at), "d MMM")}
        />
      ))}
    </WidgetList>
  );
}
