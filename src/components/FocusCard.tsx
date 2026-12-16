import type { Step } from "../types/task";

interface FocusCardProps {
    taskTitle: string;
    step: Step;
    onComplete: () => void;
}

export default function FocusCard({
    taskTitle,
    step,
    onComplete
}: FocusCardProps) {
    return (
        <div className="w-full max-w-lg rounded-2xl bg-slate-800 p-8">
            <p className="text-slate-400">
                {taskTitle}
            </p>

            <h2 className="mt-4 text-3xl font semibold">
                {step.title}
            </h2>

            <p className="mt-3 text-slate-400">
                About {step.estimatedMinutes} minutes
            </p>
            <button
                onClick={onComplete}
                className="mt-8 w-full rounded-xl bg-emerald-600 p-3 font-medium hover:bg-emerald-500"
            >
                I've done this
            </button>
        </div>
    );
}