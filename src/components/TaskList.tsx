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
        <div className="w-full max-w-lg rounded-2xl bg-slate-800 p-6">
            <h2 className="mb-4 text-xl font-semibold">
                Your workload
            </h2>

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
                        className="mb-3 rounded-xl bg-slate-900 p-4"
                    >
                        <summary className="cursor-pointer">
                            <span className="font-medium">
                                {task.title}
                            </span>

                            <p className="text-sm text-slate-400">
                                {completedSteps}/{task.steps.length} completed
                            </p>

                            <div className="mt-2 h-1.5 rounded-full bg-slate-700">
                                <div
                                    className="h-full rounded-full bg-emerald-500"
                                    style={{ width: `${progress}%` }}
                                />
                            </div>
                        </summary>

                        {completedSteps < task.steps.length && (
                            <button
                                type="button"
                                onClick={() => onSelectTask(task.id)}
                                className="mt-3 w-full rounded-lg bg-emerald-600 p-2 test-sm font-medium hover:bg-emerald-500"
                            >
                                Focus on this assignment
                            </button>
                        )}

                        <div className="mt-4 space-y-3 border-t border-slate-700 pt-4">
                            {task.steps.map((step) => (
                                <label
                                    key={step.id}
                                    className="flex cursor-pointer items-start gap-3"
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
                                        className="mt-1 accent-emerald-500"
                                    />

                                    <span className={
                                        step.completed
                                            ? "flex-1 text-slate-500 line-through"
                                            : "flex-1 text-slate-200"
                                    }>
                                        {step.title}
                                    </span>

                                    <span className="text-xs text-slate-400">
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