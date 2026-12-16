import type { Capacity } from "../types/capacity";

interface CapacityCheckInProps {
    capacity: Capacity;
    onChange: (Capacity: Capacity) => void;
}

export default function CapacityCheckInProps({
    capacity,
    onChange
}: CapacityCheckInProps) {
    return (
        <div className="w-full max-w-lg rounded-2xl bg-slate-800 p-6">
            <h2 className="mb-4 text-xl font-semibold">
                How are you feeling?
            </h2>

            <p className="mb-2 text-sm text-slate-400">
                Energy level
            </p>

            <div className="grid grid-cols-3 gap-2">
                {(["low", "medium", "high"] as const).map(
                    (energy) => (
                        <button
                            key={energy}
                            onClick={() =>
                                onChange({ ...capacity, energy})
                            }
                            className={`rounded-xl p-3 capitalize ${
                                capacity.energy === energy
                                    ? "bg-emerald-600"
                                    : "bg-slate-900"
                            }`}
                        >
                            {energy}
                        </button>
                    )
                )}
            </div>
            <label 
                htmlFor="available-time"
                className="mt-5 block text-sm text-slate-400"  
            >
                Available time: {capacity.availableMinutes} minutes
            </label>

            <input 
                id="available-time"
                type="range"
                min={5}
                max={120} 
                step={5}
                value={capacity.availableMinutes}
                onChange={(event) =>
                    onChange({
                        ...capacity,
                        availableMinutes: Number(event.target.value)
                    })
                }
                className="mt-3 w-full accent-emerald-500"
                />
        </div>
    );
}