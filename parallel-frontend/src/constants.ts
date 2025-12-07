// On-chain constants - Fill these with your published package and object IDs

// Move package publish output:
export const ENGINE_PACKAGE_ID =
  "0xb3e260c50fbe3638b97f1132a3faf06fa5c42023606c8bfd14a3c7621a93964c";

// Module and function names:
export const ENGINE_MODULE = "engine";
export const ENGINE_EXECUTE_FN = "execute_batch_with_stake";

// Setup call outputs (from engine::setup and staking::init_pool):
export const CONFIG_ID = "0xe41b066493aebe25f069c24b70feb9fb1b2de7d32bfede57fdf78c1b9a3747e2"; // Type: engine::Config
export const TREASURY_ID = "0xcbcfb6163f8d94f65f39cf40479262e348f727df07d4a8b41ee66beaf85606bb"; // Type: engine::Treasury
export const STAKE_POOL_ID = "0x3d45a23a3b0d7d6e611fcb55d72241eae0a972a2a7ee020e3ca966c9a7403ac5"; // Type: staking::StakePool

