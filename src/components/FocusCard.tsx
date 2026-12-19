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
        } catch (err) {
            setError(err instanceof RateLimitError ? err.message : "Couldn't simplify this step. Please try again.");
        } finally {
            setIsRebalancing(false);
        }
    }

    return (
        <div className="card focus-card" aria-busy={isRebalancing}>
            <p className="text-muted">
                {taskTitle}
            </p>

            <h2 className="step-heading">
                {step.title}
            </h2>

            <p className="mt-3 text-muted">
                About {step.estimatedMinutes} {step.estimatedMinutes === 1 ? "minute" : "minutes"}
            </p>

            <button
                onClick={onComplete}
                disabled={isRebalancing}
                className="mt-8 w-full rounded-xl bg-accent text-accent-text p-3 font-medium hover:bg-accent-hover disabled:opacity-40"
            >
                I've done this
            </button>

            <button
                onClick={handleRebalance}
                disabled={isRebalancing}
                className="mt-3 w-full rounded-xl border border-default p-3 text-foreground hover:bg-track disabled:opacity-40"
            >
                {isRebalancing
                    ? "Finding a smaller step..."
                    : "This still feels overwhelming"}
            </button>

            {error && (
                <p role="alert" className="mt-3 text-sm text-danger">
                    {error}
                </p>
            )}
        </div>
    );
}
import { RateLimitError } from "../services/taskService";
