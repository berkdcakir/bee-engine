// src/server.ts

import express from "express";
import cors from "cors";
import { batchRouter } from "./routes/batch";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/batch", batchRouter);

const PORT = process.env.PORT ?? 3000;

app.get("/health", (_req, res) => res.json({ ok: true }));

app.get("/", (_req, res) => {
  res.json({
    name: "Parallel Execution Yield Backend",
    version: "1.0.0",
    endpoints: {
      health: "GET /health",
      preview: "POST /api/batch/preview",
      execute: "POST /api/batch/execute",
    },
  });
});

app.listen(PORT, () => {
  console.log(`Parallel backend listening on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
});

