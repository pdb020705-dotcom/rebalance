import type { Task } from "../types/task";
import type { Capacity } from "../types/capacity";

const TASKS_KEY = "rebalance.tasks";

export function saveTasks(tasks: Task[]): void {
    try {
        localStorage.setItem(
            TASKS_KEY,
            JSON.stringify(tasks)
        );
    } catch (error) {
        console.error("Failed to save tasks:", error)
    }
}

export function loadTasks(): Task[] {
    try {
        const storedTasks = localStorage.getItem(TASKS_KEY);

        if (!storedTasks) {
            return [];
        }

        const parsedTasks = JSON.parse(storedTasks);

        return Array.isArray(parsedTasks)
            ? parsedTasks.filter(isValidTask)
            : [];
    } catch (error) {
        console.error("Failed to load tasks:", error);
        return [];
    }
}

const CAPACITY_KEY = "rebalance.capacity";

const DEFAULT_CAPACITY: Capacity = {
    energy: "medium",
    availableMinutes: 30
};

export function saveCapacity(capacity: Capacity): void {
    try {
        localStorage.setItem(
            CAPACITY_KEY,
            JSON.stringify(capacity)
        );
    } catch (error) {
        console.error("Failed to save capacity:", error);
    }
}

export function loadCapacity(): Capacity {
    try {
        const storedCapacity = localStorage.getItem(CAPACITY_KEY);

        if (!storedCapacity) {
            return DEFAULT_CAPACITY;
        }

        const parsed = JSON.parse(storedCapacity);

        if (
            ["low", "medium", "high"].includes(parsed?.energy) &&
            Number.isFinite(parsed.availableMinutes) &&
            parsed.availableMinutes > 0
        ) {
            return parsed;
        }

        return DEFAULT_CAPACITY;
    
    } catch {
        return DEFAULT_CAPACITY
    }
}

const ACTIVE_TASK_KEY = "rebalance.activeTask";

export function saveActiveTask(taskId: string | null): void {
    try {
        if (taskId === null) {
            localStorage.removeItem(ACTIVE_TASK_KEY);
        } else {
            localStorage.setItem(ACTIVE_TASK_KEY, taskId);
        }
    } catch (error) {
        console.error("Failed to save active task:", error);
    }
}

export function loadActiveTask(): string | null {
    try {
        return localStorage.getItem(ACTIVE_TASK_KEY);
    } catch {
        return null
    }
}

function isValidTask(value: unknown): value is Task {
    if (typeof value !== "object" || value === null) {
        return false;
    }

    const task = value as Task;

    return (
        typeof task.id === "string" &&
        typeof task.title === "string" &&
        typeof task.description === "string" &&
        (
            task.deadline === undefined ||
            (
                typeof task.deadline === "string" &&
                Number.isFinite(Date.parse(task.deadline))
            )
        ) &&
        Array.isArray(task.steps) &&
        task.steps.every(step =>
            typeof step === "object" &&
            step !== null &&
            typeof step.id === "string" &&
            typeof step.title === "string" &&
            Number.isFinite(step.estimatedMinutes) &&
            step.estimatedMinutes > 0 &&
            typeof step.completed === "boolean"
        )
    );
}