"use client";

import React, { useEffect } from "react";
import QRCode from "qrcode";

export interface PosInvoiceCodeProps {
  value: string;
  mode?: string | null;
}

export function PosInvoiceCode({ value, mode = "QR_CODE" }: PosInvoiceCodeProps) {
  const [state, setState] = React.useState<{ qrUrl: string }>({ qrUrl: "" });
  const isBarcode = mode === "BARCODE";

  useEffect(() => {
    if (isBarcode || !value) return;
    let active = true;
    void QRCode.toDataURL(value, { width: 112, margin: 1 }).then((url) => {
      if (active) setState({ qrUrl: url });
    });
    return () => { active = false; };
  }, [value, isBarcode]);

  if (isBarcode) {
    const bars = value.split("").flatMap((ch, idx) => {
      const code = ch.charCodeAt(0);
      return [
        { x: idx * 14, w: (code % 3) + 1 },
        { x: idx * 14 + 5, w: ((code >> 1) % 2) + 1 },
        { x: idx * 14 + 9, w: ((code >> 2) % 3) + 1 },
      ];
    });
    return (
      <div className="flex flex-col items-center py-1">
        <svg viewBox={`0 0 ${Math.max(120, value.length * 14)} 34`} className="h-8 w-44" aria-label={`Barcode ${value}`}>
          {bars.map((b, i) => (
            <rect key={i} x={b.x} y={0} width={b.w} height={34} fill="#18181b" />
          ))}
        </svg>
        <span className="font-mono text-[10px] font-bold tracking-widest mt-0.5">{value}</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center py-1">
      {state.qrUrl && <img src={state.qrUrl} alt={`QR ${value}`} className="w-20 h-20 border border-zinc-200 p-0.5 bg-white" />}
      <span className="font-mono text-[10px] font-bold tracking-wider mt-0.5">{value}</span>
    </div>
  );
}
