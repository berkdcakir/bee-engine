// src/DemoPlayground.tsx

import React, { useState, useMemo } from "react";
import { previewBatch } from "./api";
import {
  useCurrentAccount,
  useSignAndExecuteTransaction,
} from "@mysten/dapp-kit";
import { Transaction } from "@mysten/sui/transactions";
import { MIST_PER_SUI } from "@mysten/sui/utils";
import {
  ENGINE_PACKAGE_ID,
  ENGINE_MODULE,
  ENGINE_EXECUTE_FN,
  CONFIG_ID,
  TREASURY_ID,
  STAKE_POOL_ID,
} from "./constants";

const PLATFORM_FEE_BPS = 50; // %0.5

function randomHexAddress(): string {
  const chars = "0123456789abcdef";
  let s = "0x";
  for (let i = 0; i < 64; i++) {
    s += chars[Math.floor(Math.random() * chars.length)];
  }
  return s;
}

function generateRecipients(count: number): string[] {
  return Array.from({ length: count }, () => randomHexAddress());
}

const DemoPlayground: React.FC = () => {
  const account = useCurrentAccount();
  const isConnected = !!account;
  const { mutate: signAndExecuteBatch } = useSignAndExecuteTransaction();
  const { mutate: signAndExecuteTest } = useSignAndExecuteTransaction();

  const [mode, setMode] = useState<"10x0.001" | "100x0.0001" | "custom">(
    "10x0.001"
  );
  const [recipientCount, setRecipientCount] = useState(10);
  const [amountPerRecipientMist, setAmountPerRecipientMist] = useState(
    1_000_000 // 0.001 SUI
  );
  const [stakeRatioBps, setStakeRatioBps] = useState(3000); // %30
  const [isLoading, setIsLoading] = useState(false);
  const [preview, setPreview] = useState<null | {
    total: string;
    stakeAmount: string;
    feeAmount: string;
    need: string;
  }>(null);
  const [error, setError] = useState<string | null>(null);
  const [txDigest, setTxDigest] = useState<string | null>(null);

  // Preset butonları tıklanınca
  const applyPreset = (preset: "10x0.001" | "100x0.0001") => {
    setMode(preset);
    if (preset === "10x0.001") {
      setRecipientCount(10);
      setAmountPerRecipientMist(1_000_000); // 0.001 SUI
    } else {
      setRecipientCount(100);
      setAmountPerRecipientMist(100_000); // 0.0001 SUI
    }
    setPreview(null);
    setError(null);
    setTxDigest(null);
  };

  // amounts array'i
  const amountsArray = useMemo(
    () =>
      Array.from({ length: recipientCount }, () =>
        amountPerRecipientMist.toString()
      ),
    [recipientCount, amountPerRecipientMist]
  );

  // recipients array'i
  const recipientsArray = useMemo(
    () => generateRecipients(recipientCount),
    [recipientCount]
  );

  const formatMist = (mist: string | number) => {
    const n = typeof mist === "string" ? Number(mist) : mist;
    return `${n.toLocaleString("en-US")} MIST`;
  };

  const formatSui = (mist: string | number) => {
    const n = typeof mist === "string" ? Number(mist) : mist;
    return `${(n / 1_000_000_000).toFixed(6)} SUI`;
  };

  const handlePreview = async () => {
    try {
      setIsLoading(true);
      setError(null);
      setTxDigest(null);

      const res = await previewBatch(amountsArray, stakeRatioBps);

      setPreview({
        total: res.total,
        stakeAmount: res.stakeAmount,
        feeAmount: res.feeAmount,
        need: res.need,
      });
    } catch (e: any) {
      console.error(e);
      setError("Preview sırasında bir hata oluştu.");
    } finally {
      setIsLoading(false);
    }
  };

  // Test transaction handler
  const handleTestTx = () => {
    if (!account) {
      setError("Önce cüzdanı bağla");
      return;
    }

    const tx = new Transaction();
    const amount = BigInt(0.01 * Number(MIST_PER_SUI));
    const [coin] = tx.splitCoins(tx.gas, [amount]);
    tx.transferObjects([coin], account.address);

    signAndExecuteTest(
      {
        transaction: tx,
      },
      {
        onSuccess: (res: any) => {
          console.log("Test TX OK:", res.digest);
          setTxDigest(res.digest);
          setError(null);
        },
        onError: (err: any) => {
          console.error("Test TX ERROR:", err);
          setError(`Test tx hata: ${err.message || "Detay console'da"}`);
        },
      }
    );
  };

  // Execute batch with stake on-chain
  const handleExecuteOnChain = () => {
    if (!account) {
      setError("Önce cüzdanı bağla");
      return;
    }

    if (recipientCount === 0) {
      setError("En az 1 adres gerekli");
      return;
    }

    setIsLoading(true);
    setError(null);
    setTxDigest(null);

    const tx = new Transaction();
    tx.setGasBudget(300_000_000);

    const recArg = tx.pure.vector("address", recipientsArray);
    const amtArg = tx.pure.vector("u64", amountsArray.map((a) => BigInt(a)));
    const ratioArg = tx.pure.u64(BigInt(stakeRatioBps));

    tx.moveCall({
      target: `${ENGINE_PACKAGE_ID}::${ENGINE_MODULE}::${ENGINE_EXECUTE_FN}`,
      arguments: [
        tx.object(CONFIG_ID),
        tx.object(TREASURY_ID),
        tx.object(STAKE_POOL_ID),
        recArg,
        amtArg,
        ratioArg,
      ],
    });

    signAndExecuteBatch(
      {
        transaction: tx,
      },
      {
        onSuccess: (res: any) => {
          console.log("BATCH TX OK:", res);
          setTxDigest(res.digest);
          setError(null);
          setIsLoading(false);
        },
        onError: (err: any) => {
          console.error("BATCH TX ERROR:", err);
          setError(
            `Execute hata: ${err.message || "Detay console'da (muhtemelen MoveAbort ya da E_INSUFFICIENT_FUNDS)"}`
          );
          setIsLoading(false);
        },
      }
    );
  };

  return (
    <div
      style={{
        maxWidth: 1200,
        margin: "0 auto",
        padding: "32px 24px",
        fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
      }}
    >
      <header style={{ marginBottom: 32 }}>
        <h1
          style={{
            fontSize: 28,
            fontWeight: 600,
            marginBottom: 8,
          }}
        >
          Parallel Execution Yield – Demo Playground
        </h1>
        <p style={{ fontSize: 14, color: "#64748b", maxWidth: 800 }}>
          Tek bir transaction ile çoklu transfer + stake + platform fee. Bu
          playground jüriye gerçek bir B2B kullanım senaryosunu göstermek için
          tasarlandı.
        </p>
      </header>

      {/* Wallet connection info */}
      {!isConnected && (
        <div
          style={{
            marginBottom: 16,
            padding: 12,
            borderRadius: 12,
            border: "1px dashed #cbd5e1",
            fontSize: 13,
            background: "#fff",
            color: "#64748b",
          }}
        >
          Demo'yu çalıştırmak için sağ üstten <b>Connect Wallet</b>'a basıp
          Sui cüzdanını bağla.
        </div>
      )}

      {/* Batch senaryosu */}
      <section
        style={{
          borderRadius: 16,
          background: "white",
          padding: 20,
          boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
          marginBottom: 16,
        }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
            marginBottom: 16,
          }}
        >
          <h2 style={{ fontSize: 18, fontWeight: 500 }}>Batch senaryosu</h2>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button
              onClick={() => applyPreset("10x0.001")}
              style={{
                padding: "6px 16px",
                borderRadius: 999,
                border:
                  mode === "10x0.001"
                    ? "2px solid #000"
                    : "1px solid #cbd5e1",
                background: mode === "10x0.001" ? "#000" : "white",
                color: mode === "10x0.001" ? "white" : "#475569",
                cursor: "pointer",
                fontSize: 13,
              }}
            >
              10 adres × 0.001 SUI
            </button>
            <button
              onClick={() => applyPreset("100x0.0001")}
              style={{
                padding: "6px 16px",
                borderRadius: 999,
                border:
                  mode === "100x0.0001"
                    ? "2px solid #000"
                    : "1px solid #cbd5e1",
                background: mode === "100x0.0001" ? "#000" : "white",
                color: mode === "100x0.0001" ? "white" : "#475569",
                cursor: "pointer",
                fontSize: 13,
              }}
            >
              100 adres × 0.0001 SUI
            </button>
            <button
              onClick={() => setMode("custom")}
              style={{
                padding: "6px 16px",
                borderRadius: 999,
                border:
                  mode === "custom" ? "2px solid #000" : "1px solid #cbd5e1",
                background: mode === "custom" ? "#000" : "white",
                color: mode === "custom" ? "white" : "#475569",
                cursor: "pointer",
                fontSize: 13,
              }}
            >
              Custom
            </button>
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
            gap: 16,
          }}
        >
          <div>
            <label
              style={{
                display: "block",
                fontSize: 12,
                fontWeight: 500,
                color: "#64748b",
                marginBottom: 4,
              }}
            >
              Adres sayısı
            </label>
            <input
              type="number"
              min={1}
              max={500}
              value={recipientCount}
              onChange={(e) =>
                setRecipientCount(Math.max(1, Number(e.target.value) || 1))
              }
              style={{
                width: "100%",
                borderRadius: 8,
                border: "1px solid #cbd5e1",
                padding: "8px 12px",
                fontSize: 14,
              }}
            />
            <p style={{ marginTop: 4, fontSize: 11, color: "#94a3b8" }}>
              Demo için 1–500 arası adres oluşturuluyor (mock).
            </p>
          </div>

          <div>
            <label
              style={{
                display: "block",
                fontSize: 12,
                fontWeight: 500,
                color: "#64748b",
                marginBottom: 4,
              }}
            >
              Kişi başı miktar (MIST)
            </label>
            <input
              type="number"
              min={1}
              value={amountPerRecipientMist}
              onChange={(e) =>
                setAmountPerRecipientMist(
                  Math.max(1, Number(e.target.value) || 1)
                )
              }
              style={{
                width: "100%",
                borderRadius: 8,
                border: "1px solid #cbd5e1",
                padding: "8px 12px",
                fontSize: 14,
              }}
            />
            <p style={{ marginTop: 4, fontSize: 11, color: "#94a3b8" }}>
              1 SUI = 1,000,000,000 MIST. Örn: 1,000,000 MIST = 0.001 SUI.
            </p>
          </div>
        </div>
      </section>

      {/* Stake + fee ayarları */}
      <section
        style={{
          borderRadius: 16,
          background: "white",
          padding: 20,
          boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
          marginBottom: 16,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
            marginBottom: 16,
          }}
        >
          <h2 style={{ fontSize: 18, fontWeight: 500 }}>
            Stake & Fee ayarları
          </h2>
          <div style={{ fontSize: 12, color: "#64748b" }}>
            Platform fee:{" "}
            <span style={{ fontWeight: 600 }}>
              {PLATFORM_FEE_BPS / 100}%
            </span>
          </div>
        </div>

        <div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: 12,
              color: "#64748b",
              marginBottom: 8,
            }}
          >
            <span>Stake oranı</span>
            <span>{(stakeRatioBps / 100).toFixed(2)}% stake</span>
          </div>
          <input
            type="range"
            min={0}
            max={5000}
            step={50}
            value={stakeRatioBps}
            onChange={(e) => setStakeRatioBps(Number(e.target.value))}
            style={{ width: "100%" }}
          />
        </div>
      </section>

      {/* Preview kartları */}
      <section
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: 16,
          marginBottom: 16,
        }}
      >
        <div
          style={{
            borderRadius: 16,
            background: "white",
            padding: 16,
            boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
          }}
        >
          <div style={{ fontSize: 12, color: "#64748b", marginBottom: 4 }}>
            Toplam gönderim
          </div>
          <div style={{ fontSize: 14, fontWeight: 600 }}>
            {preview ? (
              <>
                {formatMist(preview.total)}
                <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 2 }}>
                  {formatSui(preview.total)}
                </div>
              </>
            ) : (
              "-"
            )}
          </div>
        </div>
        <div
          style={{
            borderRadius: 16,
            background: "white",
            padding: 16,
            boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
          }}
        >
          <div style={{ fontSize: 12, color: "#64748b", marginBottom: 4 }}>
            Stake amount
          </div>
          <div style={{ fontSize: 14, fontWeight: 600 }}>
            {preview ? (
              <>
                {formatMist(preview.stakeAmount)}
                <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 2 }}>
                  {formatSui(preview.stakeAmount)}
                </div>
              </>
            ) : (
              "-"
            )}
          </div>
        </div>
        <div
          style={{
            borderRadius: 16,
            background: "white",
            padding: 16,
            boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
          }}
        >
          <div style={{ fontSize: 12, color: "#64748b", marginBottom: 4 }}>
            Platform fee
          </div>
          <div style={{ fontSize: 14, fontWeight: 600 }}>
            {preview ? (
              <>
                {formatMist(preview.feeAmount)}
                <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 2 }}>
                  {formatSui(preview.feeAmount)}
                </div>
              </>
            ) : (
              "-"
            )}
          </div>
        </div>
        <div
          style={{
            borderRadius: 16,
            background: "white",
            padding: 16,
            boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
          }}
        >
          <div style={{ fontSize: 12, color: "#64748b", marginBottom: 4 }}>
            Hazineden ihtiyaç duyulan
          </div>
          <div style={{ fontSize: 14, fontWeight: 600 }}>
            {preview ? (
              <>
                {formatMist(preview.need)}
                <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 2 }}>
                  {formatSui(preview.need)}
                </div>
              </>
            ) : (
              "-"
            )}
          </div>
        </div>
      </section>

      {/* Butonlar + hata / tx */}
      <section
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: 12,
          marginBottom: 16,
        }}
      >
        <button
          onClick={handlePreview}
          disabled={isLoading || recipientCount === 0}
          style={{
            padding: "10px 16px",
            borderRadius: 999,
            border: "none",
            background: "#1e293b",
            color: "white",
            cursor: isLoading || recipientCount === 0 ? "not-allowed" : "pointer",
            opacity: isLoading || recipientCount === 0 ? 0.6 : 1,
            fontSize: 14,
          }}
        >
          Preview (gas + stake + fee)
        </button>
        <button
          onClick={handleTestTx}
          disabled={!isConnected || isLoading}
          style={{
            padding: "10px 16px",
            borderRadius: 999,
            border: "1px solid #10b981",
            background: isConnected ? "#ecfdf5" : "#f0f0f0",
            color: isConnected ? "#10b981" : "#888",
            cursor: isConnected && !isLoading ? "pointer" : "not-allowed",
            fontSize: 13,
          }}
        >
          Test TX (0.01 SUI to self)
        </button>
        <button
          onClick={handleExecuteOnChain}
          disabled={isLoading || recipientCount === 0 || !isConnected}
          style={{
            padding: "10px 16px",
            borderRadius: 999,
            border: "none",
            background: isConnected ? "#4f46e5" : "#888",
            color: "white",
            cursor:
              isConnected && recipientCount > 0 && !isLoading
                ? "pointer"
                : "not-allowed",
            opacity:
              recipientCount === 0 || !isConnected || isLoading ? 0.6 : 1,
            fontSize: 14,
          }}
        >
          Execute batch on-chain (wallet)
        </button>

        {isLoading && (
          <span style={{ fontSize: 12, color: "#64748b" }}>
            İşlem gönderiliyor…
          </span>
        )}
        {txDigest && (
          <span style={{ fontSize: 12, color: "#10b981" }}>
            Tx digest:{" "}
            <a
              href={`https://testnet.suiexplorer.com/txblock/${txDigest}`}
              target="_blank"
              rel="noreferrer"
              style={{ textDecoration: "underline" }}
            >
              {txDigest.slice(0, 10)}…
            </a>
          </span>
        )}
        {error && (
          <span style={{ fontSize: 12, color: "#ef4444", fontWeight: 500 }}>
            {error}
          </span>
        )}
      </section>

      {/* Recipient listesi */}
      {recipientsArray.length > 0 && (
        <section
          style={{
            borderRadius: 16,
            background: "white",
            padding: 20,
            boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
          }}
        >
          <h2 style={{ fontSize: 18, marginBottom: 8 }}>Recipient özet</h2>
          <p style={{ fontSize: 14, marginBottom: 8, color: "#64748b" }}>
            Toplam <b>{recipientsArray.length}</b> adres
          </p>
          <pre
            style={{
              fontSize: 12,
              maxHeight: 200,
              overflow: "auto",
              background: "#f8fafc",
              padding: 12,
              borderRadius: 8,
              border: "1px solid #e2e8f0",
            }}
          >
            {recipientsArray
              .slice(0, 50)
              .map(
                (r, i) =>
                  `${i + 1}. ${r} — amount: ${amountsArray[i]} MIST`
              )
              .join("\n")}
            {recipientsArray.length > 50 && "\n... (daha fazla)"}
          </pre>
        </section>
      )}
    </div>
  );
};

export default DemoPlayground;
