export type EnergyLevel = "low" | "medium" | "high";

export interface Capacity {
    energy: EnergyLevel;
    availableMinutes: number;
}