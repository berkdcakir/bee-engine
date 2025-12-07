// src/core/suiClient.ts

import "dotenv/config";
import {
  getFullnodeUrl,
  SuiClient,
  SuiTransactionBlockResponseOptions,
} from "@mysten/sui.js/client";
import { TransactionBlock } from "@mysten/sui.js/transactions";
import { Ed25519Keypair } from "@mysten/sui.js/keypairs/ed25519";
import {
  ENGINE_PACKAGE_ID,
  ENGINE_MODULE,
  EXECUTE_FN,
  CONFIG_ID,
  TREASURY_ID,
  STAKE_POOL_ID,
  RPC_URL,
  DEFAULT_FEE_BPS,
} from "./config";

const client = new SuiClient({
  url: process.env.SUI_RPC_URL || RPC_URL || "https://fullnode.testnet.sui.io:443",
});

function createKeypairFromEnv(): Ed25519Keypair {
  const mnemonic = process.env.SUI_MNEMONIC;
  if (!mnemonic) {
    throw new Error("SUI_MNEMONIC is not set in backend .env");
  }

  // 0.50.0 sürümünde bu fonksiyon mevcut
  const keypair = Ed25519Keypair.deriveKeypair(mnemonic);

  console.log("Backend signer address:", keypair.getPublicKey().toSuiAddress());

  return keypair;
}

export interface ExecuteBatchParams {
  recipients: string[];
  amounts: string[]; // u64 as string
  stakeRatioBps: number;
}

export async function executeBatchWithStakeOnChain(
  params: ExecuteBatchParams
) {
  const keypair = createKeypairFromEnv();

  const tx = new TransactionBlock();

  // Gas budget (testnet için rahat bir değer)
  // 0.3 SUI = 300_000_000 MIST
  tx.setGasBudget(300_000_000);

  // Argümanlar:
  // - &mut Config       -> shared object
  // - &mut Treasury     -> shared object
  // - &mut StakePool    -> shared object
  // - vector<address>
  // - vector<u64>
  // - stake_ratio_bps: u64

  tx.moveCall({
    target: `${ENGINE_PACKAGE_ID}::${ENGINE_MODULE}::${EXECUTE_FN}`,
    arguments: [
      tx.object(CONFIG_ID),
      tx.object(TREASURY_ID),
      tx.object(STAKE_POOL_ID),
      tx.pure(params.recipients),
      tx.pure(params.amounts.map((a) => BigInt(a))),
      tx.pure(BigInt(params.stakeRatioBps)),
    ],
  });

  const result = await client.signAndExecuteTransactionBlock({
    signer: keypair,
    transactionBlock: tx,
    options: {
      showEffects: true,
      showEvents: true,
    },
  });

  return result;
}

export function previewBatch(
  amounts: string[],
  stakeRatioBps: number,
  feeBps: number = DEFAULT_FEE_BPS
) {
  const total = amounts.reduce(
    (acc, a) => acc + BigInt(a),
    BigInt(0)
  );

  const feeAmount = (total * BigInt(feeBps)) / BigInt(10_000);
  const stakeAmount =
    (total * BigInt(stakeRatioBps)) / BigInt(10_000);
  const need = total + feeAmount + stakeAmount;

  return {
    total: total.toString(),
    feeAmount: feeAmount.toString(),
    stakeAmount: stakeAmount.toString(),
    need: need.toString(),
  };
}

