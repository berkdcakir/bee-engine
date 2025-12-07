// src/App.tsx

import { Link, Routes, Route, useLocation } from "react-router-dom";

import { ConnectButton, useCurrentAccount } from "@mysten/dapp-kit";

import DemoPlayground from "./DemoPlayground";
import { ContactPage } from "./ContactPage";
import Hyperspeed from "./components/Hyperspeed";
import { hyperspeedPresets } from "./components/hyperspeedPresets";

function Nav() {
  const { pathname } = useLocation();
  const account = useCurrentAccount();

  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 20,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "12px 32px",
        borderBottom: "1px solid #eee",
        backdropFilter: "blur(12px)",
        background: "rgba(250,250,250,0.9)",
      }}
    >
      <Link
        to="/"
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          textDecoration: "none",
          color: "#111",
        }}
      >
        <img
          src="/logo-bee.png"
          alt="BEE Logo"
          style={{
            height: 32,
            width: "auto",
            objectFit: "contain",
          }}
          onError={(e) => {
            // Logo yoksa gizle, text zaten var
            (e.target as HTMLImageElement).style.display = "none";
          }}
        />
        <div style={{ fontWeight: 700, display: "flex", flexDirection: "column", lineHeight: 1.2 }}>
          <span>BEE</span>
          <span style={{ fontSize: 11, opacity: 0.7, fontWeight: 400 }}>
            Parallel Execution Yield
          </span>
        </div>
      </Link>
      <nav
        style={{
          display: "flex",
          gap: 20,
          fontSize: 14,
        }}
      >
        <NavLink to="/" active={pathname === "/"}>
          Home
        </NavLink>
        <NavLink to="/docs" active={pathname === "/docs"}>
          Docs
        </NavLink>
        <NavLink to="/demo" active={pathname === "/demo"}>
          Demo
        </NavLink>
        <NavLink to="/contact" active={pathname === "/contact"}>
          For Businesses
        </NavLink>
      </nav>
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <ConnectButton />
        {account && (
          <span style={{ fontSize: 11, opacity: 0.7, textAlign: "right" }}>
            {account.address.slice(0, 6)}…{account.address.slice(-4)}
          </span>
        )}
      </div>
    </header>
  );
}

function NavLink(props: { to: string; active: boolean; children: React.ReactNode }) {
  const { to, active, children } = props;
  return (
    <Link
      to={to}
      style={{
        textDecoration: "none",
        color: active ? "#111" : "#555",
        fontWeight: active ? 600 : 400,
        position: "relative",
      }}
    >
      {children}
      {active && (
        <span
          style={{
            position: "absolute",
            left: 0,
            bottom: -4,
            width: "100%",
            height: 2,
            borderRadius: 999,
            background: "#111",
          }}
        />
      )}
    </Link>
  );
}

// ---------- Landing Page ----------

function LandingPage() {
  return (
    <div
      style={{
        position: "relative",
        minHeight: "calc(100vh - 60px)",
        overflow: "hidden",
      }}
    >
      {/* Hyperspeed background */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          zIndex: 0,
        }}
      >
        <Hyperspeed effectOptions={hyperspeedPresets.one as any} />
      </div>

      {/* Content overlay */}
      <div
        style={{
          position: "relative",
          zIndex: 1,
          padding: "40px 24px 80px",
          maxWidth: 1100,
          margin: "0 auto",
        }}
      >
        {/* HERO */}
        <section
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 2fr) minmax(0, 1.4fr)",
            gap: 32,
            alignItems: "center",
            marginBottom: 40,
          }}
        >
          <div
            style={{
              borderRadius: 24,
              padding: 28,
              background:
                "radial-gradient(circle at top left, #f9f0ff 0, rgba(255,255,255,0.98) 45%, #f1f5ff 100%)",
              boxShadow: "0 18px 55px rgba(15,15,15,0.08)",
              backdropFilter: "blur(10px)",
            }}
          >
            <span
              style={{
                fontSize: 12,
                padding: "4px 10px",
                borderRadius: 999,
                border: "1px solid rgba(0,0,0,0.08)",
                background: "rgba(255,255,255,0.8)",
              }}
            >
              Built on Sui · Parallel PTB engine
            </span>
            <h1
              style={{
                fontSize: 32,
                marginTop: 12,
                marginBottom: 8,
              }}
            >
              Business Execution Engine
            </h1>
            <p
              style={{
                fontSize: 15,
                opacity: 0.85,
                lineHeight: 1.6,
                marginBottom: 18,
              }}
            >
              Borsalar, DeFi protokolleri ve wallet sağlayıcılar için tek
              transaction ile çoklu transfer + staking + platform fee. Parallel
              execution ile kampanya, airdrop ve salary ödemelerini tek seferde
              çalıştırın.
            </p>
            <ul
              style={{
                fontSize: 14,
                lineHeight: 1.7,
                marginBottom: 20,
                paddingLeft: 18,
              }}
            >
              <li>Tek tx içinde yüzlerce adrese dağıtım</li>
              <li>Aynı tx'te stake pool&apos;a fon yönlendirme</li>
              <li>Her batch işleminden platform fee üretme</li>
              <li>SDK + REST API ile enterprise entegrasyon</li>
            </ul>
            <div style={{ display: "flex", gap: 12, marginTop: 4 }}>
              <Link
                to="/demo"
                style={{
                  padding: "10px 18px",
                  borderRadius: 999,
                  background: "#111",
                  color: "white",
                  textDecoration: "none",
                  fontSize: 14,
                }}
              >
                Live Demo
              </Link>
              <Link
                to="/docs"
                style={{
                  padding: "10px 18px",
                  borderRadius: 999,
                  border: "1px solid #ccc",
                  textDecoration: "none",
                  color: "#111",
                  fontSize: 14,
                  background: "#fff",
                }}
              >
                Read Docs
              </Link>
            </div>
          </div>

          {/* Metric / Value card */}
          <div
            style={{
              borderRadius: 24,
              padding: 22,
              background: "rgba(5, 8, 22, 0.95)",
              color: "white",
              position: "relative",
              overflow: "hidden",
              backdropFilter: "blur(10px)",
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: 0,
                background:
                  "radial-gradient(circle at top, rgba(168,85,247,0.45), transparent 60%)",
                opacity: 0.8,
                pointerEvents: "none",
              }}
            />
            <div style={{ position: "relative" }}>
              <h2 style={{ fontSize: 18, marginBottom: 8 }}>Why BEE?</h2>
              <p style={{ fontSize: 13, opacity: 0.9, marginBottom: 18 }}>
                Parallel tx flow ile batch ödemeleri tek PTB içinde çalıştırır:
                gas maliyetini düşürür, operasyon riskini azaltır ve
                muhasebeleştirmeyi kolaylaştırır.
              </p>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(2,minmax(0,1fr))",
                  gap: 10,
                  fontSize: 12,
                }}
              >
                <Metric label="Tx reduction" value="1 vs 100+" />
                <Metric label="Stake routing" value="Inline, same tx" />
                <Metric label="Integration" value="SDK + REST" />
                <Metric label="Use cases" value="Salary · Airdrop · Yield" />
              </div>
              <p
                style={{
                  marginTop: 20,
                  fontSize: 11,
                  opacity: 0.75,
                }}
              >
                * Demo ortamı Sui testnet üzerinde çalışır. Production'da
                platform, kendi operator key ve treasury'leriyle çalıştırır.
              </p>
            </div>
          </div>
        </section>

        {/* Features */}
        <section style={{ marginBottom: 40 }}>
          <h2 style={{ fontSize: 20, marginBottom: 12 }}>Key capabilities</h2>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))",
              gap: 18,
            }}
          >
            <FeatureCard
              title="Parallel batch execution"
              body="Yüzlerce transfer, tek PTB içinde paralel handle edilir. Platform sadece tek bir tx planlar; BEE, split ve dağıtım mantığını üstlenir."
            />
            <FeatureCard
              title="Built-in staking routing"
              body="Toplam batch tutarının belirli bir oranı stake pool'a otomatik yönlendirilir. Yield, aynı tx içinde üretilmiş olur."
            />
            <FeatureCard
              title="B2B-ready integration"
              body="Node.js backend, REST API ve Node SDK ile borsa/fintech backend'ine birkaç satır kodla entegre edilir."
            />
          </div>
        </section>

        {/* How it works + Who is it for */}
        <section
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0,1.4fr) minmax(0,1fr)",
            gap: 24,
          }}
        >
          <div
            style={{
              borderRadius: 20,
              padding: 20,
              background: "rgba(255, 255, 255, 0.95)",
              boxShadow: "0 12px 35px rgba(15,15,15,0.05)",
              backdropFilter: "blur(10px)",
            }}
          >
            <h2 style={{ fontSize: 18, marginBottom: 10 }}>How it works</h2>
            <ol
              style={{
                fontSize: 14,
                lineHeight: 1.6,
                paddingLeft: 18,
              }}
            >
              <li>
                Platform, <code>Config</code>, <code>Treasury</code> ve{" "}
                <code>StakePool</code> set'ini deploy eder.
              </li>
              <li>
                Treasury, sıcak cüzdandan fonlanır (kampanya/maaş bütçesi).
              </li>
              <li>
                Backend, kampanya için recipient list ve tutarları hazırlar.
              </li>
              <li>
                BEE API&apos;ye tek bir <code>/api/batch/execute</code> çağrısı
                yapılır.
              </li>
              <li>
                On-chain `execute_batch_with_stake`, transfer + stake + fee'yi
                tek tx içinde çalıştırır; `BatchEvent` ile log'lar.
              </li>
            </ol>
          </div>
          <div
            style={{
              borderRadius: 20,
              padding: 20,
              background: "rgba(15, 23, 42, 0.95)",
              color: "white",
              backdropFilter: "blur(10px)",
            }}
          >
            <h2 style={{ fontSize: 18, marginBottom: 10 }}>Who is it for?</h2>
            <ul
              style={{
                fontSize: 13,
                lineHeight: 1.7,
                paddingLeft: 18,
              }}
            >
              <li>Kripto borsaları (salary payouts, campaign airdrops)</li>
              <li>DeFi protokolleri (yield share, reward distribution)</li>
              <li>Wallet provider'lar (cashback, points → on-chain tokens)</li>
              <li>SaaS fintech'ler (BaaS / treasury automation)</li>
            </ul>
            <p
              style={{
                fontSize: 12,
                opacity: 0.82,
                marginTop: 10,
              }}
            >
              Demo, bu akışın sadeleştirilmiş halini gösteriyor; gerçek hayatta
              rate limits, auth ve audit trail katmanları kolayca eklenebilir.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

function Metric(props: { label: string; value: string }) {
  return (
    <div
      style={{
        padding: 8,
        borderRadius: 10,
        background: "rgba(15,23,42,0.7)",
        border: "1px solid rgba(148,163,184,0.35)",
      }}
    >
      <div style={{ fontSize: 11, opacity: 0.8 }}>{props.label}</div>
      <div style={{ fontSize: 13, fontWeight: 600 }}>{props.value}</div>
    </div>
  );
}

function FeatureCard(props: { title: string; body: string }) {
  return (
    <div
      style={{
        borderRadius: 18,
        padding: 18,
        background: "rgba(255, 255, 255, 0.95)",
        boxShadow: "0 10px 30px rgba(15,15,15,0.04)",
        backdropFilter: "blur(10px)",
      }}
    >
      <h3 style={{ fontSize: 15, marginBottom: 6 }}>{props.title}</h3>
      <p style={{ fontSize: 13, opacity: 0.85, lineHeight: 1.6 }}>
        {props.body}
      </p>
    </div>
  );
}

// ---------- Docs Page ----------

function DocsPage() {
  return (
    <div
      style={{
        padding: "32px 24px 64px",
        maxWidth: 1000,
        margin: "0 auto",
      }}
    >
      <h1 style={{ fontSize: 26, marginBottom: 8 }}>BEE Documentation</h1>
      <p
        style={{
          fontSize: 14,
          opacity: 0.8,
          marginBottom: 24,
          maxWidth: 720,
        }}
      >
        Bu sayfa, Parallel Execution Yield mimarisini özetler: on-chain Move
        modülleri, Node.js backend API'leri ve entegrasyon akışı. Jüri'nin
        architecture slaytı gibi düşünebilirsiniz.
      </p>

      {/* Overview */}
      <DocsSection title="1. Overview">
        <ul style={{ paddingLeft: 18, lineHeight: 1.7, fontSize: 14 }}>
          <li>
            <b>Problem:</b> Çoklu transfer + staking + platform fee için onlarca
            transaction, yüksek gas ve karmaşık operasyon.
          </li>
          <li>
            <b>Çözüm:</b> Tek PTB içinde yüzlerce transfer, stake routing ve fee
            toplama.
          </li>
          <li>
            <b>Hedef kitle:</b> Borsalar, DeFi protokolleri, wallet
            sağlayıcılar, ödeme/treasury SaaS'leri.
          </li>
        </ul>
      </DocsSection>

      {/* Architecture */}
      <DocsSection title="2. High-level architecture">
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))",
            gap: 18,
          }}
        >
          <DocsCard
            title="On-chain (Move)"
            items={[
              "parallel::engine – batch, stake, fee mantığı",
              "parallel::staking – global StakePool ve total_staked",
              "Config & Treasury objects, BatchEvent log'ları",
            ]}
          />
          <DocsCard
            title="Off-chain (Backend)"
            items={[
              "Node.js + Express REST API",
              "Sui PTB builder ile server-side imzalama",
              "Preview endpoint ile gas & fee öngörüsü",
            ]}
          />
          <DocsCard
            title="Frontend (Demo)"
            items={[
              "Wallet connect (Sui dApp Kit)",
              "Preset senaryolar ve stake slider",
              "Tek tx digest ve explorer linki",
            ]}
          />
        </div>
      </DocsSection>

      {/* On-chain */}
      <DocsSection title="3. On-chain modules">
        <h3 style={{ fontSize: 15, marginBottom: 6 }}>3.1 parallel::engine</h3>
        <p style={{ fontSize: 13, lineHeight: 1.6, marginBottom: 6 }}>
          <code>Config</code>, <code>Treasury</code> ve{" "}
          <code>BatchEvent</code> struct&apos;larını yönetir. Ana fonksiyon:
        </p>
        <pre style={codeStyle}>
          {`public entry fun execute_batch_with_stake(
    config: &mut Config,
    treasury: &mut Treasury,
    pool: &mut staking::StakePool,
    recipients: vector<address>,
    amounts: vector<u64>,
    stake_ratio_bps: u64,
    ctx: &mut TxContext,
)`}
        </pre>
        <p style={{ fontSize: 13, lineHeight: 1.6, margin: "8px 0 14px" }}>
          Bu fonksiyon tek tx içinde:
          (1) recipients listesine çoklu transfer yapar,
          (2) toplam tutarın belirli oranını stake pool'a gönderir,
          (3) fee'yi platform owner'ına aktarır,
          (4) BatchEvent emit eder.
        </p>
        <h3 style={{ fontSize: 15, marginBottom: 6 }}>3.2 parallel::staking</h3>
        <p style={{ fontSize: 13, lineHeight: 1.6, marginBottom: 6 }}>
          Global bir <code>StakePool</code> tutar; <code>total_staked</code> ve
          pool bakiyesi burada saklanır. Engine,{" "}
          <code>stake_from_treasury</code> ile fon yönlendirir.
        </p>
        <pre style={codeStyle}>
          {`public struct StakePool has key, store {
    id: UID,
    owner: address,
    reward_rate_bps: u64,
    total_staked: u64,
    balance: Coin<SUI>,
}`}
        </pre>
      </DocsSection>

      {/* Backend API */}
      <DocsSection title="4. Backend API">
        <h3 style={{ fontSize: 15, marginBottom: 6 }}>4.1 Preview</h3>
        <pre style={codeStyle}>
          {`POST /api/batch/preview
{
  "amounts": ["1000000", "2000000"],
  "stakeRatioBps": 3000,
  "feeBps": 50
}`}
        </pre>
        <p style={{ fontSize: 13, lineHeight: 1.6, marginBottom: 10 }}>
          Toplam miktar, stake amount, fee amount ve treasury'den ihtiyaç
          duyulan toplam MIST değerlerini döner. UI bu endpoint'i execute
          öncesi gösterir.
        </p>
        <h3 style={{ fontSize: 15, marginBottom: 6 }}>4.2 Execute</h3>
        <pre style={codeStyle}>
          {`POST /api/batch/execute
{
  "recipients": ["0x...", "0x..."],
  "amounts": ["1000000", "2000000"],
  "stakeRatioBps": 3000
}

// response
{
  "status": "submitted",
  "digest": "0x...",
  "effects": { ... }
}`}
        </pre>
        <p style={{ fontSize: 13, lineHeight: 1.6 }}>
          Production ortamında bu endpoint; auth, rate-limit ve müşteri bazlı
          quota kontrolüyle korunur. Demo'da intentionally açık bırakılmıştır ki
          jüri kolayca test edebilsin.
        </p>
      </DocsSection>

      {/* Integration flow */}
      <DocsSection title="5. Integration flow (Borsa / Partner)">
        <ol style={{ paddingLeft: 18, lineHeight: 1.7, fontSize: 14 }}>
          <li>
            Partner, kendi cüzdanı ile <code>Config</code>,{" "}
            <code>Treasury</code> ve <code>StakePool</code> set'ini deploy
            eder.
          </li>
          <li>Treasury, sıcak cüzdandan kampanya bütçesi ile fonlanır.</li>
          <li>
            Partner backend'i, kampanya için kullanıcı listesi ve tutarları
            hazırlar.
          </li>
          <li>
            BEE SDK&apos;si ile tek bir{" "}
            <code>client.executeBatchWithStake(...)</code> çağrısı yapılır.
          </li>
          <li>
            Raporlama için <code>BatchEvent</code> log'ları çekilir; BI
            dashboard'larına gönderilir.
          </li>
        </ol>
      </DocsSection>

      {/* Roadmap */}
      <DocsSection title="6. Roadmap">
        <ul style={{ paddingLeft: 18, lineHeight: 1.7, fontSize: 14 }}>
          <li>User-level staking accounting (kullanıcı bazlı share tracking)</li>
          <li>Multi-asset desteği (Coin&lt;T&gt; generics, stablecoin + memecoin)</li>
          <li>Planlama / cron tabanlı otomatik batch akışları</li>
          <li>Advanced pricing (volume tier'lı fee modeli)</li>
        </ul>
      </DocsSection>
    </div>
  );
}

function DocsSection(props: { title: string; children: React.ReactNode }) {
  return (
    <section style={{ marginBottom: 28 }}>
      <h2 style={{ fontSize: 18, marginBottom: 8 }}>{props.title}</h2>
      {props.children}
    </section>
  );
}

function DocsCard(props: { title: string; items: string[] }) {
  return (
    <div
      style={{
        borderRadius: 16,
        padding: 16,
        background: "white",
        boxShadow: "0 8px 28px rgba(15,15,15,0.04)",
      }}
    >
      <h3 style={{ fontSize: 15, marginBottom: 6 }}>{props.title}</h3>
      <ul style={{ paddingLeft: 18, fontSize: 13, lineHeight: 1.6 }}>
        {props.items.map((i) => (
          <li key={i}>{i}</li>
        ))}
      </ul>
    </div>
  );
}

const codeStyle: React.CSSProperties = {
  fontSize: 12,
  background: "#111827",
  color: "white",
  padding: 10,
  borderRadius: 10,
  overflowX: "auto",
  marginBottom: 10,
};

// ---------- App Root ----------

function App() {
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(to bottom, #f9fafb, #f3f4f6)",
      }}
    >
      <Nav />
      <main>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/docs" element={<DocsPage />} />
          <Route path="/demo" element={<DemoPlayground />} />
          <Route path="/contact" element={<ContactPage />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
