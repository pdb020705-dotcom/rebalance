import { useState } from "react";

interface TaskInputProps {
    onSubmit: (description: string) => Promise<void>;
}

export default function TaskInput({
    onSubmit
}: TaskInputProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const [description, setDescription] = useState("");

    async function handleSubmit() {
    const text = description.trim();

    if (!text || isLoading) return;

    setIsLoading(true);
    setError("");

    try {
        await onSubmit(text);
        setDescription("");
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