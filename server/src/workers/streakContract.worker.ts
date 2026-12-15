import { Worker } from "bullmq";
import { createStreakContract } from "../services/streak.service.js";
import { bullmqWorkerConnection } from "../config/bullmq.js";
import { runStreakContractJob } from "../jobs/streakContract.job.js";
import { registerStreakScheduler } from "../jobs/registerStreakScheduler.js";
import { streakContractQueue } from "../queues/streakContract.queue.js";
import { dbApplyDueGoalVersions } from "../db/queries/milestones.queries.js";

let streakContractWorker: Worker | undefined;

export async function startStreakWorker() {
  //Run the correct function for each job type
  streakContractWorker = new Worker(
    "streak-contracts",
    async (job) => {
      if (job.name === "scan-contracts") {
        const goalsApplied = await dbApplyDueGoalVersions(); //Flip Goals First
        const contractsEnqueued = await runStreakContractJob(); //Then Create Contract
        return { goalsApplied, contractsEnqueued };
      } else if (job.name === "create-contract") {
        await createStreakContract(job.data.userId);
        return;
      } else {
        throw new Error(`Unknown Job:${job.name}`);
      }
    },
    { connection: bullmqWorkerConnection },
  );

  streakContractWorker.on("completed", (job) => {
    if (job.name === "scan-contracts") {
      const { goalsApplied, contractsEnqueued } = job.returnvalue;
      if (goalsApplied === 0 && contractsEnqueued === 0) return; //Silence Nothing Happened
      console.log("SCAN:", {
        goalsApplied,
        contractsEnqueued,
      });
      console.log("Contract created:", {
        jobId: job.id,
        userId: job.data.userId,
      });
    }
  });
  streakContractWorker.on("failed", (job, err) =>
    console.error("Failed:", {
      jobId: job?.id,
      name: job?.name,
      userId: job?.data?.userId,
      attemptsMade: job?.attemptsMade,
      error: err.message,
    }),
  );
  streakContractWorker.on("error", (err) =>
    console.error("Worker error:", err),
  );
  await registerStreakScheduler();
  console.log("Streak scan schedule registered");
}

export async function stopStreakWorker() {
  await streakContractWorker?.close();
  await streakContractQueue.close();
}
