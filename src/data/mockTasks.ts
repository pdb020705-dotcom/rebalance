import type { Task } from "../types/task";

export const mockTasks: Task[] = [
    {
        id: "task-1",
        title: "Complete the hackathon project",
        description: "Develop and submit Rebalance",
        steps: [
            {
                id: "step-1",
                title: "Initialize the project",
                estimatedMinutes: 10,
                completed: true
            },
            {
                id: "step-2",
                title: "Define Typescript interfaces",
                estimatedMinutes: 5,
                completed: true
            },
            {
                id: "step-3",
                title: "Create mock task data",
                estimatedMinutes: 5,
                completed: false
            },
            {
                id: "step-4",
                title: "Build the focus component",
                estimatedMinutes: 30,
                completed: false
            }
        ]
    },
    {
        id: "task-2",
        title: "Complete a database assignment",
        description: "Design a normalized relational database",
        steps: [
            {
                id: "step-1",
                title: "Read the assignment requirements",
                estimatedMinutes: 5,
                completed: false
            },
            {
                id: "step-2",
                title: "Identify the database entities",
                estimatedMinutes: 15,
                completed: false
            }
        ]
    }
];