# Parallel Execution Yield - Frontend Demo

Frontend demo playground for Parallel Execution Yield (BEE).

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file:
```
VITE_BACKEND_URL=http://localhost:3000
```

3. Start development server:
```bash
npm run dev
```

The playground will be available at `http://localhost:5173`

## Features

- **Preset Scenarios**: Quick setup with 10 or 100 addresses
- **Custom Mode**: Generate custom number of random addresses
- **Stake Ratio Slider**: Adjust stake percentage (0-50%)
- **Preview**: Calculate total, stake, and fee amounts before execution
- **Execute**: Send batch transaction on-chain
- **Transaction Explorer**: Direct link to Sui Explorer

## Usage

1. Select a preset or generate custom addresses
2. Adjust stake ratio using the slider
3. Click "Preview" to see calculated amounts
4. Click "Execute batch on-chain" to send transaction
5. View transaction on Sui Explorer via the digest link

## Demo Flow for Jury

1. Open playground
2. Click "10 adres × 0.001 SUI" preset
3. Set stake ratio to 30% using slider
4. Click "Preview" to show calculations
5. Click "Execute batch on-chain"
6. View transaction on Sui Explorer
7. Show that single transaction includes:
   - Multiple coin transfers
   - Stake pool deposit
   - Platform fee payment
   - Event emission
