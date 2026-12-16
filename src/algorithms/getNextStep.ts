import type { Task, Step } from "../types/task";

export function getNextStep(task: Task): Step | undefined {
    return task.steps.find((s) => s.completed === false);
}