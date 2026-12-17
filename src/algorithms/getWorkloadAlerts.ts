import type { Task } from "../types/task"

interface WorkloadAlert {
    task: Task;
    kind: "overdue" | "at-risk" | "soon";
    requiredMinutes: number;
    minutesUntilDeadline: number;
}

export function getWorkloadAlerts(
    tasks: Task[],
    now = Date.now(),
): WorkloadAlert[] {
    const alerts: WorkloadAlert[] = [];

    const pendingTasks = tasks.map((task) => ({
        task,
        deadline: task.deadline
            ? Date.parse(task.deadline)
            : NaN,
        remainingMinutes: task.steps
        .filter((step) => !step.completed)
        .reduce(
            (total, step) => total + step.estimatedMinutes,
            0
        )
    }))
    .filter((item) => 
        Number.isFinite(item.deadline) &&
        item.remainingMinutes > 0
    )
    .sort((a, b) => a.deadline - b.deadline);

    let cumulativeWorkload = 0;

    for (const item of pendingTasks) {
        const minutesUntilDeadline = Math.floor(
            (item.deadline - now) / 60000
        );

        if (minutesUntilDeadline <= 0) {
            alerts.push({
                task: item.task,
                kind: "overdue",
                requiredMinutes: item.remainingMinutes,
                minutesUntilDeadline
            });

            continue;
        }

        cumulativeWorkload += item.remainingMinutes;

        const slack =
            minutesUntilDeadline - cumulativeWorkload;

        if (slack < 0) {
            alerts.push({
                task: item.task,
                kind: "at-risk",
                requiredMinutes: cumulativeWorkload,
                minutesUntilDeadline
            });
        } else if (slack <= 120) {
            alerts.push({
                task: item.task,
                kind: "soon",
                requiredMinutes: cumulativeWorkload,
                minutesUntilDeadline
            });
        }
    }

    return alerts;
}