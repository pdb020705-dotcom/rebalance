import type { Task } from "../types/task";
import DeadlineEditor from "./DeadlineEditor";

interface TaskListProps {
    tasks: Task[];
    onStepChange: (
        taskId: string,
        stepId: string,
        completed: boolean
    ) => void;
    onSelectTask: (taskId: string) => void;
    onDeadlineChange: (
        taskId: string,
        deadline: string
    ) => void;
}

export default function TaskList({
    tasks,
    onStepChange,
    onSelectTask,
    onDeadlineChange
}: TaskListProps) {
    return (
        <div className="w-full rounded-2xl bg-surface p-6">
            <h2 className="mb-4 text-xl font-semibold">
                Your workload
            </h2>

            {tasks.length === 0 && <p className="text-muted">Your assignments will appear here after you add one.</p>}
            {tasks.map((task) => {
                const completedSteps = task.steps.filter(
                    (step) => step.completed
                ).length;

                const progress = task.steps.length
                    ? completedSteps / task.steps.length * 100
                    : 0;

                return (
                    <details
                        key={task.id}
                        className="mb-3 rounded-xl bg-surface-muted p-4"
                    >
                        <summary className="cursor-pointer">
                            <span className="font-medium">
                                {task.title}
                            </span>

                            <p className="text-sm text-muted">
                                {completedSteps}/{task.steps.length} completed
                            </p>

                            <div className="mt-2 h-1.5 rounded-full bg-track">
                                <div
                                    className="h-full rounded-full bg-accent"
                                    style={{ width: `${progress}%` }}
                                />
                            </div>
                        </summary>

                        {completedSteps < task.steps.length && (
                            <button
                                type="button"
                                onClick={() => onSelectTask(task.id)}
                                className="mt-3 w-full rounded-lg bg-accent text-accent-text p-2 text-sm font-medium hover:bg-accent-hover"
                            >
                                Focus on this assignment
                            </button>
                        )}

                        <div className="mt-4 space-y-3 border-t border-default pt-4">
                            {task.steps.map((step) => (
                                <label
                                    key={step.id}
                                    className="step-row flex cursor-pointer items-start gap-3"
                                >
                                    <input
                                        type="checkbox"
                                        checked={step.completed}
                                        onChange={(event) =>
                                            onStepChange(
                                                task.id,
                                                step.id,
                                                event.target.checked
                                            )
                                        }
                                        className="mt-1 accent-accent"
                                    />

                                    <span className={
                                        step.completed
                                            ? "flex-1 text-muted line-through"
                                            : "flex-1 text-foreground"
                                    }>
                                        {step.title}
                                    </span>

                                    <span className="text-xs text-muted">
                                        {step.estimatedMinutes}m
                                    </span>
                                </label>
                            ))}
                        </div>
                        <DeadlineEditor
                            key={task.deadline ?? "no-deadline"}
                            deadline={task.deadline}
                            onSave={(deadline) =>
                                onDeadlineChange(task.id, deadline)
                            }
                        />
                    </details>
                );
            })}
        </div>
    );
}
