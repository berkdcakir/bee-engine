# Parallel Execution Yield Backend

Backend API for Parallel Execution Yield (BEE) - Batch transfer + staking on Sui.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Copy `.env.example` to `.env` and fill in the values:
```bash
cp .env.example .env
```

3. Update `src/core/config.ts` with your on-chain IDs:
   - `ENGINE_PACKAGE_ID` - from `sui client publish`
   - `CONFIG_ID` - from `engine::setup`
   - `TREASURY_ID` - from `engine::setup`
   - `STAKE_POOL_ID` - from `staking::init_pool`

4. Set your mnemonic in `.env`:
   
   **Get your mnemonic:**
   ```bash
   # List all keys
   sui keytool list
   
   # Export mnemonic for a specific alias
   sui keytool export <ALIAS> --json
   ```
   
   The output will include a `mnemonic` field. Copy it to `.env`:
   ```
   SUI_MNEMONIC=word1 word2 word3 ... word12   # 12-word mnemonic phrase
   ```
   
   **Alternative:** If you have a mnemonic phrase already, just paste it:
   ```
   SUI_MNEMONIC=abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about
   ```
   
   **Important:** 
   - Make sure the operator address (derived from mnemonic) has enough SUI for gas fees
   - The backend will log the signer address on startup
   - Check balance: `sui client balance --address <OPERATOR_ADDRESS>`
   - Get testnet SUI from faucet if needed

## Running

Development mode:
```bash
npm run dev
```

Production build:
```bash
npm run build
npm start
```

## API Endpoints

### Health Check
```
GET /health
```

### Preview Batch
```
POST /api/batch/preview
Body: {
  "amounts": ["1000000", "2000000"],
  "stakeRatioBps": 3000,
  "feeBps": 50  // optional
}
```

### Execute Batch
```
POST /api/batch/execute
Body: {
  "recipients": ["0x...", "0x..."],
  "amounts": ["1000000", "2000000"],
  "stakeRatioBps": 3000
}
```

## On-chain Setup Commands

### 1. Publish Package
```bash
sui client publish --gas-budget 200000000
```

### 2. Setup Engine
```bash
sui client call \
  --package <PACKAGE_ID> \
  --module engine \
  --function setup \
  --args <OWNER_ADDRESS> 50 \
  --gas-budget 100000000
```

### 3. Init Pool
```bash
sui client call \
  --package <PACKAGE_ID> \
  --module staking \
  --function init_pool \
  --args <OWNER_ADDRESS> 1000 \
  --gas-budget 100000000
```

Copy the object IDs from the transaction outputs to `src/core/config.ts`.

