import type { Capacity } from "../types/capacity";
import { ENERGY_LIMITS } from "../constants/capacity";

const ENERGY_DESCRIPTIONS = {
    low: "Let's keep things small and manageable.",
    medium: "You're comfortable tackling moderately sized steps.",
    high: "You're ready to tackle longer, more involved steps."
}

interface CapacityCheckInProps {
    capacity: Capacity;
    onChange: (Capacity: Capacity) => void;
}

export default function CapacityCheckInProps({
    capacity,
    onChange
}: CapacityCheckInProps) {
    return (
        <div className="w-full rounded-2xl bg-surface p-6">
            <h2 className="mb-2 text-xl font-semibold">
                How are you feeling?
            </h2>

            <p className="mb-4 text-sm text-muted">
                Energy suggests a step size based on duration, not a measure of mental energy.
            </p>

            <div className="grid grid-cols-3 gap-2">
                {(["low", "medium", "high"] as const).map(
                    (energy) => (
                        <button
                            key={energy}
                            type="button"
                            aria-pressed={capacity.energy === energy}
                            onClick={() =>
                                onChange({ ...capacity, energy})
                            }
                            className={`flex flex-col items-center
                                gap-1 rounded-xl px-2 py-4
                                transition-colors ${
                                capacity.energy === energy
                                    ? "bg-accent"
                                    : "bg-surface-muted hover:bg-track"
                            }`}
                        >
                            <span className="font-medium capitalize">
                                {energy}
                            </span>

                            <span className="text-xs">
                                Up to {ENERGY_LIMITS[energy]} min
                            </span>
                        </button>
                    )
                )}
            </div>

            <p className="mt-3 text-sm text-muted">
                {ENERGY_DESCRIPTIONS[capacity.energy]}
            </p>

            <div className="my-5 border-t border-default"/>

            <label
                htmlFor="available-time"
                className="flex justify-between text-sm text-muted"
            >
                <span>Available session time</span>

                <span className="font-medium text-foreground">
                    {capacity.availableMinutes} minutes
                </span>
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
                className="mt-3 w-full accent-accent"
            />
            <p className="mt-2 text-xs text-muted">
                Your total available time, not the length
                of an individual step.
            </p>

        </div>
    );
}
