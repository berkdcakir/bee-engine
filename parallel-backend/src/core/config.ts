// src/core/config.ts

// On-chain sabitler - publish ve setup sonrası buraya ekle
export const ENGINE_PACKAGE_ID = "0x..."; // publish çıktısından
export const ENGINE_MODULE = "engine";
export const STAKING_MODULE = "staking";
export const EXECUTE_FN = "execute_batch_with_stake";

// Setup sonrası bu ID'leri ekle
export const CONFIG_ID = "0x..."; // setup çıktısı
export const TREASURY_ID = "0x...";
export const STAKE_POOL_ID = "0x..."; // init_pool çıktısı

// Network ayarları
export const NETWORK = process.env.SUI_NETWORK ?? "testnet";
export const RPC_URL =
  process.env.SUI_RPC_URL ?? "https://fullnode.testnet.sui.io:443";

// Fee oranı (Config.fee_bps ile eşit olmalı)
export const DEFAULT_FEE_BPS = 50; // %0.5

