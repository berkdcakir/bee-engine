// src/api.ts

import axios from "axios";

const BASE_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:3000";

export interface PreviewResponse {
  total: string;
  feeAmount: string;
  stakeAmount: string;
  need: string;
}

export interface ExecuteResponse {
  status: string;
  digest: string;
  effects?: any;
  events?: any;
}

export async function previewBatch(
  amounts: string[],
  stakeRatioBps: number,
  feeBps = 50
): Promise<PreviewResponse> {
  const res = await axios.post(`${BASE_URL}/api/batch/preview`, {
    amounts,
    stakeRatioBps,
    feeBps,
  });
  return res.data;
}

export async function executeBatch(
  recipients: string[],
  amounts: string[],
  stakeRatioBps: number
): Promise<ExecuteResponse> {
  const res = await axios.post(`${BASE_URL}/api/batch/execute`, {
    recipients,
    amounts,
    stakeRatioBps,
  });
  return res.data;
}

