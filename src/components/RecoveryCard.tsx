import type { Task } from "../types/task";

interface RecoveryCardProps {
    task: Task;
    kind: "overdue" | "at-risk" | "soon";
    requiredMinutes: number;
    minutesUntilDeadline: number;
    onFocus: () => void;
    onReview: () => void;
}

export default function RecoveryCard ({
    task,
    kind,
    requiredMinutes,
    minutesUntilDeadline,
    onFocus,
    onReview
}: RecoveryCardProps) {
    const messages = {
        overdue: {
            title: "Let's get back on track",
            description:
                "The original deadline has passed. Your progress is preserved."
        },
        "at-risk": {
            title: "Let's reassess your workload",
            description:
                "Your estimated workload may exceed the time available before this deadline."
        },
        soon: {
            title: "A deadline is approaching",
            description:
                "There is limited flexibility in your remaining schedule."
        }
    };

    const message = messages[kind]

    return (
        <div className="recovery-card">
            <h2 className="text-lg font-semibold text-warning">
                {message.title}
            </h2>

            <p className="mt-2 font-medium">
                {task.title}
            </p>

            <p className="mt-2 text-sm text-muted">
                {message.description}
            </p>

            <div className="mt-3 text-sm text-muted">
                <p>{kind === "overdue" ? "Remaining assignment work" : "Combined work due by this deadline"}: {requiredMinutes} {requiredMinutes === 1 ? "minute" : "minutes"}</p>
                <p>Deadline: {task.deadline && new Date(task.deadline).toLocaleString()}</p>
                {kind !== "overdue" && <p>Time until deadline: {minutesUntilDeadline} {minutesUntilDeadline === 1 ? "minute" : "minutes"}</p>}
            </div>

            <button
                onClick={onFocus}
                className="mt-4 w-full rounded-xl bg-accent text-accent-text p-3 hover:bg-accent-hover"
            >
                Focus on this assignment
            </button>

            <button
                onClick={onReview}
                className="mt-2 w-full rounded-xl border border-default p-3 text-sm hover:bg-track"
            >
                Review my assignments
            </button>
        </div>
    )
}
