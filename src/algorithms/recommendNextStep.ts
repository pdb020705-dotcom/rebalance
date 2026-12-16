import type { Task, Step } from "../types/task";
import type { Capacity } from "../types/capacity";
import { getNextStep } from "./getNextStep";

interface Recommendation {
    task: Task;
    step: Step;
    urgency: number;
    fitsCapacity: boolean;
}

const energyLimits = {
    low: 5,
    medium: 25,
    high: 60
};

function getUrgency(task: Task, now: number): number {
    if (!task.deadline) return 0;

    const deadline = Date.parse(task.deadline);

    if (!Number.isFinite(deadline)) return 0;

    const minutesUntilDeadline = (deadline - now) / 60000;
    
    const remainingMinutes = task.steps
        .filter((step) => !step.completed)
        .reduce(
            (total, step) => total + step.estimatedMinutes,
            0
        );
    
    const slack = minutesUntilDeadline - remainingMinutes;

    if (minutesUntilDeadline <= 0) return 100;
    if (slack <= 0) return 95;
    if (slack <= 120) return 80;
    if (slack <= 1440) return 60;
    if (slack <= 4320) return 30;

    return 10;
}

export function recommendedNextStep(
    tasks: Task[],
    capacity: Capacity,
    now = Date.now()
): Recommendation | undefined {
    const maxDuration = Math.min(
        capacity.availableMinutes,
        energyLimits[capacity.energy]
    );
    
    let best: Recommendation | undefined;

    for (const task of tasks) {
        const step = getNextStep(task);

        if (!step) continue;

        const candidate: Recommendation = {
            task,
            step,
            urgency: getUrgency(task, now),
            fitsCapacity: step.estimatedMinutes <= maxDuration
        };

        if (!best || isBetter(candidate, best)) {
            best = candidate;
        }
    }

    return best;
}

function isBetter(
    candidate: Recommendation,
    current: Recommendation
): boolean {
    if (candidate.fitsCapacity !== current.fitsCapacity) {
        return candidate.fitsCapacity;
    }

    if (candidate.urgency !== current.urgency) {
        return candidate.urgency > current.urgency;
    }

    return (
        candidate.step.estimatedMinutes <
        current.step.estimatedMinutes
    );
}