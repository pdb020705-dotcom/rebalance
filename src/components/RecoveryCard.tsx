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
        <div className="mb-6 w-full max-w-lg ronded-2xl border border-amber-500/30 bg-slate-800 p-6">
            <h2 className="text-lg font-semibold text-amber-400">
                {message.title}
            </h2>
            
            <p className="mt-2 font-medium">
                {task.title}
            </p>

            <p className="mt-2 text-sm text-slate-400">
                {message.description}
            </p>

            {kind !== "overdue" && (
                <div className="mt-4 space-y-1 text-sm text-slate-300">
                    <p>
                        Estimated work: {requiredMinutes} minutes
                    </p>
                    <p>
                        Time until deadline: {minutesUntilDeadline} minutes
                    </p>
                </div>
            )}

            <button
                onClick={onFocus}
                className="mt-4 w-full rounded-xl bg-emerald-600 p-3 hover:bg-emerald-500"
            >
                Focus on this assignment
            </button>

            <button
                onClick={onReview}
                className="mt-2 w-full rounded-xl border border-slate-600 p-3 text-sm hover:bg-slate-700"
            >
                Review my assignments
            </button>
        </div>
    )
}