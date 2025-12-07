# On-chain Publish ve Setup Rehberi

Bu rehber, Move kontratlarını publish edip backend için gerekli ID'leri toplama adımlarını içerir.

## 1. Publish Package

### 1.1. Active Address Kontrolü
```bash
sui client active-address
```

### 1.2. Build Kontrolü
```bash
cd /home/berkcakir/Projelerim/bee
sui move build
```

### 1.3. Publish
```bash
sui client publish --gas-budget 200000000
```

**Çıktıdan alınacaklar:**
- `packageId` - `ENGINE_PACKAGE_ID` olarak `parallel-backend/src/core/config.ts`'e eklenecek
- `created` altındaki object ID'ler (eğer varsa)

## 2. Setup Transaction'ları

### 2.1. Engine Setup

```bash
sui client call \
  --package <PACKAGE_ID> \
  --module engine \
  --function setup \
  --args <OWNER_ADDRESS> 50 \
  --gas-budget 100000000
```

**Çıktıdan alınacaklar:**
- `created` altında:
  - Config object ID → `CONFIG_ID`
  - Treasury object ID → `TREASURY_ID`

**Örnek:**
```bash
sui client call \
  --package 0x1234567890abcdef... \
  --module engine \
  --function setup \
  --args 0xYourOwnerAddress 50 \
  --gas-budget 100000000
```

### 2.2. Staking Pool Init

```bash
sui client call \
  --package <PACKAGE_ID> \
  --module staking \
  --function init_pool \
  --args <OWNER_ADDRESS> 1000 \
  --gas-budget 100000000
```

**Çıktıdan alınacaklar:**
- `created` altında:
  - StakePool object ID → `STAKE_POOL_ID`

**Örnek:**
```bash
sui client call \
  --package 0x1234567890abcdef... \
  --module staking \
  --function init_pool \
  --args 0xYourOwnerAddress 1000 \
  --gas-budget 100000000
```

## 3. ID'leri Backend'e Ekleme

`parallel-backend/src/core/config.ts` dosyasını açıp şu değerleri güncelleyin:

```typescript
export const ENGINE_PACKAGE_ID = "0x..."; // publish çıktısından
export const CONFIG_ID = "0x...";          // setup çıktısından
export const TREASURY_ID = "0x...";        // setup çıktısından
export const STAKE_POOL_ID = "0x...";      // init_pool çıktısından
```

## 4. Private Key Export

Backend için private key'i export edin:

```bash
# Method 1: Keytool ile
sui keytool export --key-identity <key-identity> --key-file key.json

# Method 2: Active address'ten
sui client active-address --json | jq -r '.privateKey'
```

Çıkan Base64 formatındaki key'i `.env` dosyasına ekleyin:
```
SUI_PRIVATE_KEY=AQIDBAUGBwgJCgsMDQ4PEBESExQVFhcYGRobHB0eHyAhIiMkJSYnKCkqKywtLi8wMTIzNDU2Nzg5Ojs8PT4/QEFCQ0RFRkdISUpLTE1OT1BRUlNUVVZXWFlaW1xdXl9gYWJjZGVmZ2hpamtsbW5vcHFyc3R1dnd4eXp7fH1+f4CBgoOEhYaHiImKi4yNjo+QkZKTlJWWl5iZmpucnZ6foKGio6SlpqeoqaqrrK2ur7CxsrO0tba3uLm6u7y9vr/AwcLDxMXGx8jJysvMzc7P0NHS09TV1tfY2drb3N3e3+Dh4uPk5ebn6Onq6+zt7u/w8fLz9PX29/j5+vv8/f7/
```

## 5. Treasury Fonlama (Opsiyonel)

Treasury'ye SUI yüklemek için:

```bash
sui client call \
  --package <PACKAGE_ID> \
  --module engine \
  --function deposit_treasury \
  --args <CONFIG_ID> <TREASURY_ID> <COIN_OBJECT_ID> \
  --gas-budget 100000000
```

## 6. Test

Backend'i başlatıp test edin:

```bash
cd parallel-backend
npm install
npm run dev
```

Health check:
```bash
curl http://localhost:3000/health
```

Preview test:
```bash
curl -X POST http://localhost:3000/api/batch/preview \
  -H "Content-Type: application/json" \
  -d '{
    "amounts": ["1000000", "2000000"],
    "stakeRatioBps": 3000
  }'
```

## Notlar

- Tüm ID'ler `0x` ile başlamalı
- Testnet için RPC URL: `https://fullnode.testnet.sui.io:443`
- Devnet için RPC URL: `https://fullnode.devnet.sui.io:443`
- Mainnet için RPC URL: `https://fullnode.mainnet.sui.io:443`

