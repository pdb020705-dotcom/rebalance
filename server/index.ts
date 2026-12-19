import express from "express";
import { fileURLToPath } from "node:url";
import { generateTask } from "./gemini.ts";
import { limited } from "./limits.ts";

const app = express();
const PORT = Number(process.env.PORT || 3001);
const production = process.env.NODE_ENV === "production";

// Trust only the nearest proxy on Render. Ignore forwarded IPs locally.
if (production && process.env.RENDER === "true") app.set("trust proxy", 1);

app.use(express.json({ limit: "16kb" }));

app.get("/api/health", (_req, res) => {
    res.json({
        status: "ok"
    });
});

app.post("/api/tasks/decompose", limited(async (req, res) => {
    try {
        const { description } = req.body ?? {};

        if (
            typeof description !== "string" ||
            !description.trim() ||
            description.length > 3000 ||
            !/\p{L}/u.test(description)
        ) {
            return res.status(400).json({
                error: "A valid task description is required"
            });
        }

        const task = await generateTask(description.trim());

        return res.json(task);

    } catch {
        console.error("Task decomposition failed");

        return res.status(500).json({
            error: "Failed to decompose task"
        });
    }
}));

app.post("/api/tasks/rebalance", limited(async (req, res) => {
    try {
        const {
            description,
            stepTitle,
            estimatedMinutes
        } = req.body ?? {};

        if (
            typeof description !== "string" ||
            !description.trim() ||
            description.length > 3000 ||
            typeof stepTitle !== "string" ||
            !stepTitle.trim() ||
            typeof estimatedMinutes !== "number" ||
            !Number.isInteger(estimatedMinutes) ||
            estimatedMinutes <= 0
        ) {
            return res.status(400).json({
                error: "Invalid step information"
            });
        }

        const result = await generateTask(description, {
            stepTitle,
            estimatedMinutes
        });

        return res.json(result.steps);
    } catch {
        console.error("Step decomposition failed");
        return res.status(500).json({
            error: "Failed to break down step"
        });
    }
}));

app.use("/api", (_req, res) => {
    res.status(404).json({ error: "Unknown API route" });
});

if (production) {
    const dist = fileURLToPath(new URL("../dist/", import.meta.url));
    app.use(express.static(dist));
    app.get("/{*path}", (_req, res) => res.sendFile("index.html", { root: dist }));
}

app.listen(PORT, production ? "0.0.0.0" : "127.0.0.1", () => {
    console.log(`Rebalance backend running on port ${PORT}`);
});
