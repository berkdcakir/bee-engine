# BEE - Parallel Execution Yield

**Business Execution Engine** - Borsalar, DeFi protokolleri ve wallet sağlayıcılar için tek transaction ile çoklu transfer + staking + platform fee altyapısı.

## 🚀 Özellikler

- **Tek Transaction**: Yüzlerce adrese paralel transfer, stake routing ve platform fee tek PTB içinde
- **Gas Optimizasyonu**: Çoklu işlemler tek transaction'da birleştirilerek gas maliyeti düşürülür
- **Built-in Staking**: Batch tutarının belirli bir oranı otomatik olarak stake pool'a yönlendirilir
- **Platform Fee**: Her batch işleminden sabit veya hacme bağlı fee üretimi
- **Enterprise Ready**: SDK + REST API ile kolay entegrasyon

## 📁 Proje Yapısı

```
bee/
├── sources/              # Move kontratları
│   ├── engine.move      # Ana batch + stake + fee mantığı
│   └── staking.move     # Global stake pool yönetimi
├── parallel-backend/    # Node.js + Express REST API
│   ├── src/
│   │   ├── core/        # Sui client ve config
│   │   ├── routes/      # API endpoint'leri
│   │   └── server.ts    # Express server
│   └── package.json
├── parallel-frontend/   # React + Vite demo uygulaması
│   ├── src/
│   │   ├── components/  # UI bileşenleri
│   │   ├── App.tsx      # Ana uygulama
│   │   ├── DemoPlayground.tsx
│   │   └── ContactPage.tsx
│   └── package.json
├── ARCHITECTURE.md      # Detaylı mimari dokümantasyonu
└── PUBLISH_GUIDE.md     # Move package publish rehberi
```

## 🛠️ Kurulum

### Gereksinimler

- [Sui CLI](https://docs.sui.io/build/install) (Move kontratları için)
- Node.js 18+ (Backend ve Frontend için)
- npm veya yarn

### 1. Move Kontratlarını Derle

```bash
# Proje kök dizininde
sui move build
```

### 2. Backend Kurulumu

```bash
cd parallel-backend
npm install

# .env dosyası oluştur
cp .env.example .env
# .env içine SUI_MNEMONIC ekle (sui keytool export <ALIAS> --json)

# src/core/config.ts içine on-chain ID'leri ekle:
# - ENGINE_PACKAGE_ID (publish çıktısından)
# - CONFIG_ID, TREASURY_ID, STAKE_POOL_ID (setup çıktılarından)
```

Backend'i başlat:
```bash
npm run dev
```

### 3. Frontend Kurulumu

```bash
cd parallel-frontend
npm install

# src/constants.ts içine on-chain ID'leri ekle:
# - ENGINE_PACKAGE_ID
# - CONFIG_ID, TREASURY_ID, STAKE_POOL_ID
```

Frontend'i başlat:
```bash
npm run dev
```

## 📖 Kullanım

### On-chain Setup

1. **Package Publish**:
```bash
sui client publish --gas-budget 200000000
```

2. **Engine Setup**:
```bash
sui client call \
  --package <PACKAGE_ID> \
  --module engine \
  --function setup \
  --args <OWNER_ADDRESS> 50 \
  --gas-budget 200000000
```

3. **Stake Pool Init**:
```bash
sui client call \
  --package <PACKAGE_ID> \
  --module staking \
  --function init_pool \
  --args <OWNER_ADDRESS> 500 \
  --gas-budget 200000000
```

### Backend API

**Preview Batch**:
```bash
POST http://localhost:3000/api/batch/preview
{
  "amounts": ["1000000", "2000000"],
  "stakeRatioBps": 3000,
  "feeBps": 50
}
```

**Execute Batch** (Backend - preview için):
```bash
POST http://localhost:3000/api/batch/execute
{
  "recipients": ["0x...", "0x..."],
  "amounts": ["1000000", "2000000"],
  "stakeRatioBps": 3000
}
```

### Frontend Demo

1. Wallet'ı bağla (Connect Wallet)
2. Demo Playground'da:
   - Preset seç veya custom ayarla
   - Adres sayısı ve kişi başı miktarı belirle
   - Stake oranını ayarla
   - Preview ile önizle
   - Execute batch on-chain ile wallet'tan onayla

## 🏗️ Mimari

### On-chain (Move)

- **`parallel::engine`**: Batch transfer, stake routing, fee toplama
- **`parallel::staking`**: Global stake pool ve total_staked tracking

### Off-chain

- **Backend**: Node.js + Express REST API, Sui SDK ile PTB builder
- **Frontend**: React + Vite, Sui dApp Kit ile wallet entegrasyonu

Detaylı mimari için [ARCHITECTURE.md](./ARCHITECTURE.md) dosyasına bakın.

## 🧪 Test

### Move Unit Tests

```bash
sui move test
```

### Backend Test

```bash
cd parallel-backend
npm test
```

## 📝 Dokümantasyon

- [ARCHITECTURE.md](./ARCHITECTURE.md) - Detaylı mimari açıklaması
- [PUBLISH_GUIDE.md](./PUBLISH_GUIDE.md) - Move package publish rehberi
- [parallel-backend/README.md](./parallel-backend/README.md) - Backend dokümantasyonu
- [parallel-frontend/README.md](./parallel-frontend/README.md) - Frontend dokümantasyonu

## 🎯 Kullanım Senaryoları

- **Kripto Borsaları**: Salary payouts, campaign airdrops
- **DeFi Protokolleri**: Yield share, reward distribution
- **Wallet Provider'lar**: Cashback, points → on-chain tokens
- **FinTech SaaS**: BaaS / treasury automation

## 🔧 Geliştirme

### Move Kontratları

```bash
# Build
sui move build

# Test
sui move test

# Publish (testnet)
sui client publish --gas-budget 200000000
```

### Backend

```bash
cd parallel-backend
npm run dev    # Development mode
npm run build  # Production build
npm start      # Production mode
```

### Frontend

```bash
cd parallel-frontend
npm run dev    # Development server
npm run build  # Production build
npm run preview # Preview production build
```

## 📄 Lisans

MIT

## 🤝 Katkıda Bulunma

1. Fork yapın
2. Feature branch oluşturun (`git checkout -b feature/amazing-feature`)
3. Commit yapın (`git commit -m 'Add amazing feature'`)
4. Push yapın (`git push origin feature/amazing-feature`)
5. Pull Request açın

## 📧 İletişim

B2B partner başvuruları için: `/contact` sayfasından formu doldurun.

---

**Built on Sui** · Parallel PTB Engine

