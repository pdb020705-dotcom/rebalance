import { useState } from "react";

interface DeadlineEditorProps {
    deadline: string | undefined;
    onSave: (deadline: string) => void;
}

function toLocalDateTime(deadline: string | undefined) {
    if (!deadline) return "";

    const date = new Date(deadline);

    if (!Number.isFinite(date.getTime())) return "";

    const local = new Date(
        date.getTime() - date.getTimezoneOffset() * 60000
    );

    return local.toISOString().slice(0, 16);
}


export default function DeadlineEditor({
    deadline,
    onSave
}: DeadlineEditorProps) {
    const [value, setValue] = useState(
        () => toLocalDateTime(deadline)
    );

    return (
        <details className="mt-4 text-sm text-slate-400">
            <summary className="cursor-pointer">
                Update deadline
            </summary>

            <form
                onSubmit={(event) => {
                    event.preventDefault();

                    const date = new Date(value);

                    if (Number.isFinite(date.getTime())) {
                        onSave(date.toISOString());
                    }
                }}
                className="mt-3 space-y-2"
            >
                <input 
                    aria-label="Updated assignment deadline"
                    type="datetime-local"
                    value={value}
                    onChange={(event) =>
                        setValue(event.target.value)
                    }
                    className="w-full rounded-lg bg-slate-800 p-3"
                    required
                />

                <button
                    type="submit"
                    disabled={!value}
                    className="w-full rounded-lg bg-slate-700 p-2 hover:bg-slate-600 disabled:opacity-40"
                >
                    Save deadline
                </button>
            </form>
        </details>
    );
}