export interface Step {
    id: string;
    title: string;
    estimatedMinutes: number;
    completed: boolean;
}

export interface Task {
    id: string;
    title: string;
    description: string;
    deadline?: string;
    steps: Step[];
}