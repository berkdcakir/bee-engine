// src/routes/batch.ts

import { Router } from "express";
import {
  executeBatchWithStakeOnChain,
  previewBatch,
} from "../core/suiClient";
import { DEFAULT_FEE_BPS } from "../core/config";

export const batchRouter = Router();

// Execute
batchRouter.post("/execute", async (req, res) => {
  try {
    const { recipients, amounts, stakeRatioBps } = req.body;

    if (
      !Array.isArray(recipients) ||
      !Array.isArray(amounts) ||
      typeof stakeRatioBps !== "number"
    ) {
      return res.status(400).json({ error: "Invalid payload" });
    }

    if (recipients.length !== amounts.length) {
      return res.status(400).json({ error: "Length mismatch" });
    }

    if (recipients.length === 0) {
      return res.status(400).json({ error: "Empty recipients array" });
    }

    const txResult = await executeBatchWithStakeOnChain({
      recipients,
      amounts: amounts.map((a: any) => String(a)),
      stakeRatioBps,
    });

    // Basit bir response; istersen txResult.effects/events'ten BatchEvent çekersin
    res.json({
      status: "submitted",
      digest: txResult.digest,
      effects: txResult.effects,
      events: txResult.events,
    });
  } catch (err: any) {
    console.error("=== EXECUTE ERROR RAW ===");
    console.error(err);
    console.error("=== EXECUTE ERROR JSON ===");
    try {
      console.error(JSON.stringify(err, null, 2));
    } catch (_) {}

    const detail =
      err?.response?.data ??
      err?.message ??
      String(err);

    res.status(500).json({ error: "Execute failed", detail });
  }
});

// Preview
batchRouter.post("/preview", async (req, res) => {
  try {
    const { amounts, stakeRatioBps, feeBps } = req.body;

    if (!Array.isArray(amounts) || typeof stakeRatioBps !== "number") {
      return res.status(400).json({ error: "Invalid payload" });
    }

    const result = previewBatch(
      amounts.map((a: any) => String(a)),
      stakeRatioBps,
      feeBps ?? DEFAULT_FEE_BPS
    );

    res.json(result);
  } catch (err: any) {
    console.error("Preview batch error:", err);
    res.status(500).json({
      error: "Preview failed",
      detail: err.message,
    });
  }
});

