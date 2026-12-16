import { useState } from "react";

interface TaskInputProps {
    onSubmit: (
        description: string,
        deadline?: string
    ) => Promise<void>;
}

export default function TaskInput({
    onSubmit
}: TaskInputProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const [description, setDescription] = useState("");
    const [deadline, setDeadline] = useState("");

    async function handleSubmit() {
    const text = description.trim();

    if (!text || isLoading) return;

    if (!/\p{L}/u.test(text)) {
        setError("Please describe something you need to get done.");
        return;
    }

    setIsLoading(true);
    setError("");

    try {
        await onSubmit(
            text,
            deadline ? new Date(deadline).toISOString() : undefined
        );
        setDescription("");
        setDeadline("");
    } catch {
        setError("Couldn't generate your task. Please try again.");
    } finally {
        setIsLoading(false);
    }
    }

    return (
        <form
            onSubmit={(event) => {
                event.preventDefault();
                handleSubmit();
            }}
            className="w-full max-w-lg rounded-2xl bg-slate-800 p-6"
        >
            <label 
                htmlFor="task-description"
                className="text-xl font-semibold"
            >
                What's on your mind?
            </label>

            <textarea
                id="task-description"
                value={description}
                onChange={(event) =>
                    setDescription(event.target.value)
                }
                disabled={isLoading}
                placeholder="Tell us what you need to get done..."
                className="mt-4 min-h-32 w-full resize-y rounded-xl bg-slate-900 p-4"
            />
            <details className="mt-3">
                <summary className="cursor-pointer text-sm text-slate-400">
                    Add a deadline (optional)
                </summary>

                <input
                    aria-label="Task deadline"
                    type="datetime-local"
                    value={deadline}
                    onChange={(event) =>
                        setDeadline(event.target.value)
                    }
                    disabled={isLoading}
                    className="mt-2 w-full rounded-lg bg-slate-900 p-3"
                />
            </details>
            <button
                type="submit"
                disabled={!description.trim() || isLoading}
                className="mt-4 w-full rounded-xl bg-emerald-600 p-3 font-medium hover:bg-emerald-500 disabled:opacity-40"                
            >
                {isLoading ? "Breaking down your task..." : "Help me get started"}
            </button>
            {error && (
                <p className="mt-3 text-sm text-red-400">
                    {error}
                </p>
            )}
        </form>
    );
}