import { motion, useReducedMotion } from "framer-motion";

type MetricCardProps = {
  label: string;
  value: number;
  text?: string;
  isActive?: boolean;
};



export function MetricCard({ label, value, text, isActive }: MetricCardProps) {
  const reducedMotion = useReducedMotion();
  return (
    <motion.div
      initial={{
        opacity: 0,
        translateY: 20,
      }}
      animate={{
        opacity: 1,
        translateY: 0
      }}

      className={`flex flex-col justify-center gap-2 p-5 rounded-2xl bg-gray-800/20 border border-white/15 text-white ${isActive ? "bg-purple-600/90 border-transparent font-bold" : ""}`}>
      <span className="text-sm font-medium">{label}</span>
      <span className={`text-4xl font-bold flex items-center gap-4  ${isActive ? "text-white-400" : ""}`}>{value}{value === 0 && <p className="text-sm text-white/80 font-normal">- {text}</p>}</span>
    </motion.div>
  );
}
