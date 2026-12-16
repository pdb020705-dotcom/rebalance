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
            description.length > 3000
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

app.listen(PORT, "127.0.0.1", () => {
    console.log(`Rebalance backend running on port ${PORT}`);
});