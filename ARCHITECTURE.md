# Parallel Execution Yield (BEE – Business Execution Engine)

## 1. Amaç ve Değer Önerisi

**Amaç:**

Borsalar, DeFi protokolleri ve cüzdan sağlayıcılar için:

- Tek bir transaction ile:
  - Yüzlerce adrese SUI / token dağıtmak (salary, airdrop, kampanya, cashback, vb.)
  - Aynı transaction içinde, toplamın bir kısmını stake pool'a kilitlemek
  - Platform fee'sini çıkarmak

**Değer Önerisi (B2B):**

- **Gas optimizasyonu:** Çoklu transfer + staking + fee → tek transaction.
- **Basit entegrasyon:** SDK / REST API üzerinden tek bir `batch+stake` çağrısı.
- **Yeni gelir modeli:** Her paralel batch tx'i için sabit / değişken fee alınabilir.
- **İyi UX:** Son kullanıcı 1 işlem yapar ama arkada airdrop + staking + platform fee birlikte çalışır.

---

## 2. Yüksek Seviye Mimari

### 2.1. Bileşenler

- **On-chain Move kontratları**
  - `parallel::engine`
  - `parallel::staking`

- **Off-chain Backend (Node.js / TypeScript)**
  - REST API:
    - `POST /api/batch/execute`
    - `POST /api/batch/preview`
  - Sui SDK (PTB builder)
  - Loglama & metrikler

- **Demo Frontend (React / Next / Vite)**
  - "Demo Playground" sayfası
  - Preset senaryolar, random adresler, stake oranı slider'ı
  - Tx sonucu ve metrikler

---

## 3. On-chain Kontrat Mimarisi

### 3.1. Modül: `parallel::engine`

Bu modül, tüm batch işlemlerinin ve staking entegrasyonunun beyni.

#### 3.1.1. Struct'lar

```move
public struct Config has key, store {
    id: UID,
    owner: address,
    fee_bps: u64,
    total_batches: u64,
    total_transfers: u64,
    total_staked: u64,
}

public struct Treasury has key, store {
    id: UID,
    balance: Coin<SUI>,
}

public struct BatchEvent has copy, drop, store {
    batch_id: u64,
    transfers: u64,
    total_amount: u64,
    staked_amount: u64,
    fee_amount: u64,
}
```

**Config**

- Platform owner'ı (owner)
- Fee oranı (fee_bps, 10_000 baz puan = %100)
- Batch / transfer / stake istatistikleri

**Treasury**

- Batch transfer + stake işlemlerinin yürütüldüğü hazine.

**BatchEvent**

- Her batch işleminde emit edilen event.
- Dashboard & grafikli metrikler için kullanılabilir.

#### 3.1.2. Setup & Sahiplik

```move
public struct ENGINE has drop {}

fun init(_witness: ENGINE, _ctx: &mut TxContext) {
    // Boş; gerçek kurulum setup ile yapılır.
}

public entry fun setup(
    owner: address,
    fee_bps: u64,
    ctx: &mut TxContext,
) { ... }
```

`setup` çağrıldığında yeni bir Config ve Treasury object'i yaratılır ve owner'a verilir.

Bu owner genellikle bir borsa/DeFi/wallet backend cüzdanıdır.

**Helper:**

```move
fun assert_owner(config: &Config, signer_addr: address) { ... }
```

Owner'a özel fonksiyonlar bu helper ile korunur.

#### 3.1.3. Treasury İşlemleri

```move
public entry fun deposit_treasury(
    _config: &mut Config,
    treasury: &mut Treasury,
    funds: Coin<SUI>,
) { ... }

public entry fun withdraw_from_treasury(
    config: &mut Config,
    treasury: &mut Treasury,
    amount: u64,
    recipient: address,
    ctx: &mut TxContext,
) { ... }
```

- `deposit_treasury`: Treasury'e fon yükleme (borsanın sıcak cüzdanından).
- `withdraw_from_treasury`: Sadece config.owner, hazineden çekim yapabilir.

#### 3.1.4. Basit Batch Transfer (Stake Yok)

```move
public entry fun batch_transfer_from_treasury(
    config: &mut Config,
    treasury: &mut Treasury,
    recipients: vector<address>,
    amounts: vector<u64>,
    ctx: &mut TxContext,
) { ... }
```

Tek transaction ile `recipients[i]` adreslerine `amounts[i]` kadar SUI gönderir.

Sadece çoklu transfer use-case'ini göstermek için kullanılır.

`config.total_batches` ve `config.total_transfers` güncellenir.

#### 3.1.5. Batch + Stake + Fee (Ana Fonksiyon)

```move
public entry fun execute_batch_with_stake(
    config: &mut Config,
    treasury: &mut Treasury,
    pool: &mut staking::StakePool,
    recipients: vector<address>,
    amounts: vector<u64>,
    stake_ratio_bps: u64,
    ctx: &mut TxContext,
) { ... }
```

**Adımlar:**

1. `amounts` üzerinden `total` hesaplanır.
2. Fee ve stake:
   - `fee_amount = total * config.fee_bps / 10_000`
   - `stake_amount = total * stake_ratio_bps / 10_000`
3. `need = total + fee_amount + stake_amount` için Treasury'de yeterli bakiye kontrol edilir.
4. Treasury'den:
   - `fee_coin`
   - `stake_coin`
   - `send_pool` (kullanıcılara dağıtılacak tutar) split edilir.
5. `fee_coin` → `config.owner`'a transfer edilir.
6. `stake_coin` → `staking::stake_from_treasury(pool, stake_coin)`
7. `send_pool` loop ile `recipients[i]` adreslerine dağıtılır.
8. `config.total_batches`, `config.total_transfers`, `config.total_staked` güncellenir.
9. `BatchEvent` emit edilir.

**Özet:**

Tek bir transaction ile:
- Çoklu transfer
- Stake
- Platform fee
- Event / log

### 3.2. Modül: `parallel::staking`

Basit bir global stake pool; kullanıcı bazlı accounting yok, batch bazlı toplam stake izleniyor.

#### 3.2.1. Struct

```move
public struct StakePool has key, store {
    id: UID,
    owner: address,
    reward_rate_bps: u64,
    total_staked: u64,
    balance: Coin<SUI>,
}
```

- `reward_rate_bps`: UI'de APY veya teorik getiri göstermek için.
- `total_staked`: Pool'daki toplam stake miktarı.
- `balance`: Pool'daki SUI.

#### 3.2.2. Init

```move
public struct STAKING has drop {}

fun init(_witness: STAKING, _ctx: &mut TxContext) { }

public entry fun init_pool(
    owner: address,
    reward_rate_bps: u64,
    ctx: &mut TxContext,
) { ... }
```

`init_pool` ile tek bir stake pool oluşturulur, owner'a verilir.

#### 3.2.3. Treasury'den Stake

```move
public fun stake_from_treasury(
    pool: &mut StakePool,
    coins: Coin<SUI>,
) { ... }
```

Engine'den gelen SUI'yi pool'a ekler.

- `pool.total_staked` güncellenir.
- `pool.balance` ile join yapılır.

#### 3.2.4. Owner Withdrawal (Opsiyonel)

```move
public entry fun withdraw_from_pool(
    pool: &mut StakePool,
    amount: u64,
    recipient: address,
    ctx: &mut TxContext,
) { ... }
```

Pool owner'ı, pool'dan fon çekebilir (örneğin staking getirisi dağıtılırken).

---

## 4. Backend Mimarisi (Node.js / TypeScript)

### 4.1. Amaç

Partnerlere direkt kontrat çağrısı yerine:

REST API + SDK vererek entegrasyonu basitleştirmek.

### 4.2. Önerilen klasör yapısı

```
parallel-backend/
  src/
    server.ts
    routes/
      batch.ts
    core/
      suiClient.ts
      config.ts
      logger.ts
```

### 4.3. Önemli Endpoint'ler

#### 4.3.1. POST /api/batch/execute

**Body:**

```json
{
  "recipients": ["0x...", "0x..."],
  "amounts": [1000000, 2000000],
  "stakeRatioBps": 3000
}
```

**Akış:**

1. `amounts` ve `recipients` validasyon.
2. `suiClient` ile PTB oluştur:
   - `moveCall` → `parallel::engine::execute_batch_with_stake`
   - Argümanlar: `CONFIG_ID`, `TREASURY_ID`, `STAKE_POOL_ID`, `recipients`, `amounts`, `stakeRatioBps`
3. Operator private key ile imzalanır.
4. Tx gönderilir; digest döndürülür.

**Response örneği:**

```json
{
  "status": "submitted",
  "txDigest": "XXXX",
  "recipients": 100,
  "totalAmount": "1230000000",
  "stakedAmount": "369000000",
  "feeAmount": "12300000"
}
```

#### 4.3.2. POST /api/batch/preview

Sadece matematiksel preview:

```json
{
  "amounts": [1000000, ...],
  "stakeRatioBps": 3000
}
```

**Geri dönen:**

- `total`
- `stake_amount`
- `fee_amount`

UI tarafında "tek tx ile şu kadar stake + fee çıkacak" diye gösterilir.

---

## 5. Demo Frontend (Playground)

### 5.1. /demo Sayfası Bileşenleri

- **Batch Scenario seçim kutusu**
  - Preset 1: 10 adres × 0.1 SUI
  - Preset 2: 100 adres × 0.01 SUI
  - Preset 3: Custom

- **Stake Ratio Slider**
  - %0 – %50 arası slider → `stakeRatioBps`

- **Random Address Generator**
  - Sui adres formatına benzeyen pseudo adresler.

- **Execute Button**
  - `POST /api/batch/execute` çağırır.

- **Sonuç & Metrikler**
  - Tx hash (Sui Explorer link)
  - Kaç adrese gönderildi
  - Toplam tutar
  - Stake edilen miktar
  - Fee miktarı
  - Basit gas karşılaştırması: "100 ayrı tx → 1 tx"

---

## 6. Partner Kullanım Senaryosu

1. `engine::setup` + `staking::init_pool` ile config/treasury/pool set'i yaratılır.

2. Partner (borsa/DeFi/wallet):
   - Treasury'e SUI yükler (`deposit_treasury`).
   - Kendi backend'inde batch ödemelerini planlar (kampanya, airdrop, vb.).

3. Her kampanya için:
   - 1 API çağrısı: `POST /api/batch/execute`
   - Arkada:
     - 100+ kullanıcıya ödeme
     - Stake pool'a fon transferi
     - Platform fee kesimi
     - Event log

---

## 7. Genişletilebilirlik

- **User-level staking accounting**
  - Her kullanıcı için stake share tutmak (MVP sonrası).

- **Çoklu token desteği**
  - `Coin<T>` generics ile SUI dışındaki token'ları desteklemek.

- **Scheduling**
  - Backend tarafında saatlik/günlük otomatik batch işlemleri.

- **Gelişmiş pricing**
  - Tx başına sabit fee + volume bazlı ek fee.

---

## 8. Özet (Slaytlar için)

**Problem:**

Çoklu transfer + staking + fee için çok sayıda tx, yüksek gas, kötü UX.

**Çözüm:**

`parallel::engine` + `parallel::staking` ile tek tx içinde:
- Çoklu transfer
- Stake
- Platform fee
- Event log

**Mimari:**

- Move kontratları (engine + staking)
- Node backend (REST API + PTB)
- Demo frontend (Playground: random accounts + slider + metrics)

**Hedef kitle:**

Borsalar, DeFi protokolleri, wallet provider'lar (B2B).

---

## 9. On-chain Flow: Setup Nasıl Olacak?

Jüriye anlatırken ve backend'de kullanırken senin flow şöyle olacak:

1. **Deploy** `parallel::engine` ve `parallel::staking` modülleri (aynı package içinde).

2. **Engine setup:**
   ```
   parallel::engine::setup(owner, fee_bps)
   ```
   **Çıktı:**
   - Config object ID
   - Treasury object ID

3. **Pool setup:**
   ```
   parallel::staking::init_pool(owner, reward_rate_bps)
   ```
   **Çıktı:**
   - StakePool object ID

4. **Treasury fonlama:**
   ```
   engine::deposit_treasury(config_id, treasury_id, funds)
   ```
   Borsa / partner SUI yüklüyor.

5. **Batch çağrısı:**
   Backend üzerinden `execute_batch_with_stake(config_id, treasury_id, pool_id, recipients, amounts, stake_ratio_bps)`

Bunların ID'lerini backend'in `config.ts` dosyasında sabit olarak tutacaksın:

```typescript
// src/core/config.ts
export const ENGINE_PACKAGE_ID = "0x...";
export const ENGINE_MODULE = "engine";
export const STAKING_MODULE = "staking";

export const CONFIG_ID = "0x<Config object id>";
export const TREASURY_ID = "0x<Treasury object id>";
export const STAKE_POOL_ID = "0x<StakePool object id>";
```

---

## 10. Şimdi Ne Yapman Gerekiyor? (Net To-Do List)

1. ✅ **Kontrat düzeltmelerini uygula**
   - ✅ `increment_total_staked`'i kaldır (double-count fix).
   - ✅ Hata kodlarını toparla (`E_INSUFFICIENT_FUNDS` vs).

2. **Config/Treasury/Pool setup için tek seferlik tx'leri at**
   - Çıkan object ID'leri not et → backend `config.ts`'e koy.

3. **Backend'te minimal PTB çağrısını yaz**
   - `execute_batch_with_stake` için 1 fonksiyon.

4. **Frontend'te /demo sayfasını ayağa kaldır**
   - Preset + slider + result ekranı.

5. ✅ **ARCHITECTURE.md'yi repo köküne ekle**
   - Jüri repoya baktığında "Bu ürün gerçek B2B çözüm" hissini direkt alacak.

