import type { Task } from "../types/task";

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