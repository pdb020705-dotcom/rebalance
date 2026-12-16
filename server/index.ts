import express from "express";
import { generateTask } from "./gemini";

const app = express();
const PORT = 3001;

app.use(express.json({ limit: "16kb" }));

app.get("/api/health", (_req, res) => {
    res.json({
        status: "ok"
    });
});

app.post("/api/tasks/decompose", async (req, res) => {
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

    } catch (error) {
        console.error("Task decomposition failed:", error);

        return res.status(500).json({
            error: "Failed to decompose task"
        });
    }
});

app.post("/api/tasks/rebalance", async (req, res) => {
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
        } catch (error) {
            console.error("Step decomposition failed:", error);
            
            return res.status(500).json({
                error: "Failed to break down step"
        });
    }
});
app.listen(PORT, "127.0.0.1", () => {
    console.log(`Rebalance backend running on port ${PORT}`);
});