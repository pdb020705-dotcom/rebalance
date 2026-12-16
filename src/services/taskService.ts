import type { Task, Step } from "../types/task";

export async function createTask(
    description: string
): Promise<Task> {
    const response = await fetch("/api/tasks/decompose", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ description })
    });

    if (!response.ok) {
        throw new Error("Failed to generate task");
    }

    return await response.json();
}

export async function rebalanceStep(
    description: string,
    step: Step
): Promise<Step[]> {
    const response = await fetch("/api/tasks/rebalance", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            description,
            stepTitle: step.title,
            estimatedMinutes: step.estimatedMinutes
        })
    });

    if (!response.ok) {
        throw new Error("Failed to break down step");
    }

    return await response.json();
 }
