import type { Step } from "../types/task";
import { useState } from "react";

interface FocusCardProps {
    taskTitle: string;
    step: Step;
    onComplete: () => void;
    onRebalance: () => Promise<void>;
}

export default function FocusCard({
    taskTitle,
    step,
    onComplete,
    onRebalance
}: FocusCardProps) {

    const [isRebalancing, setIsRebalancing] = useState(false);
    const [error, setError] = useState("");

    async function handleRebalance() {
        if (isRebalancing) return;

        setIsRebalancing(true);
        setError("");

        try {
            await onRebalance();
        } catch {
            setError("Couldn't simplify this step. Please try again.");
        } finally {
            setIsRebalancing(false);
        }
    }

    return (
        <div className="w-full max-w-lg rounded-2xl bg-slate-800 p-8">
            <p className="text-slate-400">
                {taskTitle}
            </p>

            <h2 className="mt-4 text-3xl font-semibold">
                {step.title}
            </h2>

            <p className="mt-3 text-slate-400">
                About {step.estimatedMinutes} minutes
            </p>

            <button
                onClick={onComplete}
                disabled={isRebalancing}
                className="mt-8 w-full rounded-xl bg-emerald-600 p-3 font-medium hover:bg-emerald-500 disabled:opacity-40"
            >
                I've done this
            </button>

            <button
                onClick={handleRebalance}
                disabled={isRebalancing}
                className="mt-3 w-full rounded-xl border border-slate-600 p-3 text-slate-300 hover:bg-slate-700 disabled:opacity-40"
            >
                {isRebalancing
                    ? "Finding a smaller step..."
                    : "This still feels overwhelming"}
            </button>

            {error && (
                <p className="mt-3 text-sm text-red-400">
                    {error}
                </p>
            )}
        </div>
    );
}