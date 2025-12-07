// src/ContactPage.tsx

import React, { useState } from "react";

export const ContactPage: React.FC = () => {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit: React.FormEventHandler<HTMLFormElement> = (e) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    console.log("B2B contact form:", Object.fromEntries(data.entries()));
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 5000);
  };

  return (
    <div
      style={{
        maxWidth: 1200,
        margin: "0 auto",
        padding: "40px 24px",
        fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
      }}
    >
      <header style={{ marginBottom: 32 }}>
        <p
          style={{
            fontSize: 12,
            fontWeight: 600,
            textTransform: "uppercase",
            letterSpacing: "0.05em",
            color: "#4f46e5",
            marginBottom: 12,
          }}
        >
          B2B Partner Başvuru Formu
        </p>
        <h1
          style={{
            fontSize: 32,
            fontWeight: 600,
            marginBottom: 12,
          }}
        >
          BEE ile kurumunuza paralel execution altyapısı ekleyin
        </h1>
        <p
          style={{
            fontSize: 14,
            color: "#64748b",
            maxWidth: 800,
            lineHeight: 1.6,
          }}
        >
          Borsalar, DeFi protokolleri ve wallet sağlayıcılar için tek
          transaction içinde çoklu transfer + staking + platform fee
          altyapısı sunuyoruz. Aşağıdaki formu doldurun; entegrasyon
          seçenekleri ve fiyatlama için ekibimiz sizinle iletişime geçsin.
        </p>
      </header>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
          gap: 32,
        }}
      >
        {/* Form */}
        <form
          onSubmit={handleSubmit}
          style={{
            borderRadius: 16,
            background: "white",
            padding: 24,
            boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: 16,
              marginBottom: 16,
            }}
          >
            <div>
              <label
                style={{
                  display: "block",
                  fontSize: 12,
                  fontWeight: 500,
                  color: "#475569",
                  marginBottom: 4,
                }}
              >
                Şirket adı
              </label>
              <input
                name="company"
                required
                style={{
                  width: "100%",
                  borderRadius: 8,
                  border: "1px solid #cbd5e1",
                  padding: "8px 12px",
                  fontSize: 14,
                }}
              />
            </div>
            <div>
              <label
                style={{
                  display: "block",
                  fontSize: 12,
                  fontWeight: 500,
                  color: "#475569",
                  marginBottom: 4,
                }}
              >
                İlgili kişi
              </label>
              <input
                name="contactName"
                required
                style={{
                  width: "100%",
                  borderRadius: 8,
                  border: "1px solid #cbd5e1",
                  padding: "8px 12px",
                  fontSize: 14,
                }}
              />
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: 16,
              marginBottom: 16,
            }}
          >
            <div>
              <label
                style={{
                  display: "block",
                  fontSize: 12,
                  fontWeight: 500,
                  color: "#475569",
                  marginBottom: 4,
                }}
              >
                İş e-postası
              </label>
              <input
                type="email"
                name="email"
                required
                style={{
                  width: "100%",
                  borderRadius: 8,
                  border: "1px solid #cbd5e1",
                  padding: "8px 12px",
                  fontSize: 14,
                }}
              />
            </div>
            <div>
              <label
                style={{
                  display: "block",
                  fontSize: 12,
                  fontWeight: 500,
                  color: "#475569",
                  marginBottom: 4,
                }}
              >
                Kurum tipi
              </label>
              <select
                name="segment"
                style={{
                  width: "100%",
                  borderRadius: 8,
                  border: "1px solid #cbd5e1",
                  padding: "8px 12px",
                  fontSize: 14,
                  background: "white",
                }}
              >
                <option value="exchange">Kripto borsası</option>
                <option value="defi">DeFi protokolü</option>
                <option value="wallet">Wallet sağlayıcısı</option>
                <option value="fintech">FinTech / ödeme servisi</option>
                <option value="other">Diğer</option>
              </select>
            </div>
          </div>

          <div style={{ marginBottom: 16 }}>
            <label
              style={{
                display: "block",
                fontSize: 12,
                fontWeight: 500,
                color: "#475569",
                marginBottom: 4,
              }}
            >
              Tahmini aylık batch hacmi
            </label>
            <input
              name="volume"
              placeholder="Örn: 50.000 kullanıcıya aylık salary/airdrop"
              style={{
                width: "100%",
                borderRadius: 8,
                border: "1px solid #cbd5e1",
                padding: "8px 12px",
                fontSize: 14,
              }}
            />
          </div>

          <div style={{ marginBottom: 16 }}>
            <label
              style={{
                display: "block",
                fontSize: 12,
                fontWeight: 500,
                color: "#475569",
                marginBottom: 8,
              }}
            >
              Tercih ettiğiniz entegrasyon tipi
            </label>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 8,
              }}
            >
              {["SDK", "REST API", "Custom / white-label"].map((label) => (
                <label
                  key={label}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                    borderRadius: 999,
                    border: "1px solid #cbd5e1",
                    padding: "6px 12px",
                    fontSize: 12,
                    cursor: "pointer",
                  }}
                >
                  <input
                    type="checkbox"
                    name="integration"
                    value={label}
                    style={{ width: 14, height: 14 }}
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </div>

          <div style={{ marginBottom: 20 }}>
            <label
              style={{
                display: "block",
                fontSize: 12,
                fontWeight: 500,
                color: "#475569",
                marginBottom: 4,
              }}
            >
              Kısaca kullanım senaryonuzu anlatın
            </label>
            <textarea
              name="message"
              rows={4}
              placeholder="Örn: payroll, kampanya airdrop'u, cashback, staking yield paylaşımı vb."
              style={{
                width: "100%",
                borderRadius: 8,
                border: "1px solid #cbd5e1",
                padding: "8px 12px",
                fontSize: 14,
                fontFamily: "inherit",
                resize: "vertical",
              }}
            />
          </div>

          <button
            type="submit"
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 999,
              background: "#000",
              color: "white",
              padding: "10px 20px",
              fontSize: 14,
              fontWeight: 500,
              border: "none",
              cursor: "pointer",
            }}
          >
            Gönder ve demo iste
          </button>

          {submitted && (
            <p
              style={{
                fontSize: 12,
                color: "#10b981",
                marginTop: 12,
                lineHeight: 1.5,
              }}
            >
              Teşekkürler! Demo ortamı ve entegrasyon detayları için ekibimiz
              sizinle e-posta üzerinden iletişime geçecek. (Bu demo ortamında
              veriler sadece console.log'a düşüyor.)
            </p>
          )}
        </form>

        {/* Sağ tarafta "neden BEE" kutusu */}
        <aside
          style={{
            borderRadius: 16,
            background: "#0f172a",
            color: "#e2e8f0",
            padding: 24,
          }}
        >
          <h2
            style={{
              fontSize: 18,
              fontWeight: 600,
              marginBottom: 16,
              color: "white",
            }}
          >
            Neden BEE?
          </h2>
          <ul
            style={{
              listStyle: "none",
              padding: 0,
              margin: 0,
              fontSize: 14,
              lineHeight: 1.8,
              marginBottom: 24,
            }}
          >
            <li>• Tek tx ile maaş, airdrop, cashback ve staking akışları.</li>
            <li>
              • Exchange / DeFi / wallet altyapısına SDK + REST ile hızlı
              entegrasyon.
            </li>
            <li>
              • Her batch için ek gelir modeli: sabit + hacme bağlı fee.
            </li>
            <li>
              • Operasyonel yükü azaltan parallel execution PTB mimarisi.
            </li>
          </ul>

          <div
            style={{
              marginTop: 16,
              borderRadius: 12,
              background: "rgba(15, 23, 42, 0.6)",
              padding: 16,
              fontSize: 12,
            }}
          >
            <div
              style={{
                fontWeight: 600,
                color: "#f1f5f9",
                marginBottom: 8,
              }}
            >
              Tipik kullanım örnekleri
            </div>
            <p style={{ marginBottom: 4, lineHeight: 1.6 }}>
              • "Salary as a Service": şirketler için toplu maaş ödeme.
            </p>
            <p style={{ marginBottom: 4, lineHeight: 1.6 }}>
              • Kampanya / airdrop batch'leri + otomatik staking.
            </p>
            <p style={{ lineHeight: 1.6 }}>
              • CEX → on-chain payroll / loyalty dağıtımları.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};

