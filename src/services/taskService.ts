import type { Task, Step } from "../types/task";

export class RateLimitError extends Error {}

function checkResponse(response: Response) {
    if (response.status === 429) {
        const seconds = Number(response.headers.get("Retry-After"));
        throw new RateLimitError(seconds > 0
            ? `Rebalance is busy. Please try again in ${seconds} seconds.`
            : "Rebalance is busy. Please try again shortly.");
    }
    if (!response.ok) throw new Error("Task request failed");
}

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

    checkResponse(response);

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

    checkResponse(response);

    return await response.json();
 }
