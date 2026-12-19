import type { Request, Response } from "express";

// One process, both routes. The global cap also bounds the IP history.
const recent: { ip: string; time: number }[] = [];
const minute = 60_000;
let active = 0;

export function limited(handler: (req: Request, res: Response) => Promise<unknown>) {
    return async (req: Request, res: Response) => {
        const now = Date.now();
        const ip = req.ip ?? "unknown";
        while (recent.length && recent[0].time <= now - minute) recent.shift();

        const client = recent.filter(entry => entry.ip === ip);
        const oldest = client.length >= 15 ? client[0] : recent.length >= 60 ? recent[0] : null;
        if (oldest || active >= 5) {
            const seconds = oldest ? Math.ceil((oldest.time + minute - now) / 1000) : 5;
            res.set("Retry-After", String(seconds)).status(429).json({
                error: "Too many requests. Please try again shortly."
            });
            return;
        }

        recent.push({ ip, time: now });
        active++;
        try {
            await handler(req, res);
        } finally {
            // A disconnected client can still have a pending Gemini call.
            active--;
        }
    };
}
