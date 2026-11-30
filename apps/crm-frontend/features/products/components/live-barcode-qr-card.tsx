"use client";

import React, { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { GoogleIcon } from "@/components/ui/google-icon";
import { useCatalogStore } from "@/stores/use-catalog-store";

// Standard Code 128B bar widths (11 modules per character, 106 = Start B, 107 = Stop)
const CODE128_PATTERNS: string[] = [
  "212222","222122","222221","121223","121322","131222","122213","122312","132212","221213",
  "221312","231212","112232","122132","122231","113222","123122","123221","223211","221132",
  "221231","213212","223112","312131","311222","321122","321221","312212","322112","322211",
  "212123","212321","232121","111323","131123","131321","112313","132113","132311","211313",
  "231113","231311","112133","112331","132131","113123","113321","133121","313121","211331",
  "231131","213113","213311","213131","311123","311321","331121","312113","312311","332111",
  "314111","221411","431111","111224","111422","121124","121421","141122","141221","112214",
  "112412","122114","122411","142112","142211","241211","221114","413111","241112","134111",
  "111242","121142","121241","114212","124112","124211","411212","421112","421211","212141",
  "214121","412121","111143","111341","131141","114113","114311","411113","411311","113141",
  "114131","311141","411131","211412","211214","211232","2331112",
];

function encodeCode128B(text: string): Array<{ x: number; w: number }> {
  const clean = text.replace(/[^\x20-\x7E]/g, "").slice(0, 24) || "000000";
  const codes: number[] = [104]; // Start Code B
  let checksum = 104;
  for (let i = 0; i < clean.length; i++) {
    const val = clean.charCodeAt(i) - 32;
    codes.push(val);
    checksum += val * (i + 1);
  }
  codes.push(checksum % 103);
  codes.push(106); // Stop

  const bars: Array<{ x: number; w: number }> = [];
  let cursor = 0;
  for (const code of codes) {
    const pattern = CODE128_PATTERNS[code] || CODE128_PATTERNS[0];
    for (let i = 0; i < pattern.length; i++) {
      const width = Number(pattern[i]);
      if (i % 2 === 0) {
        bars.push({ x: cursor, w: width });
      }
      cursor += width;
    }
  }
  return bars;
}

export interface LiveBarcodeQrCardProps {
  name: string;
  sku: string;
  barcode: string;
  price: string;
  unitSymbol: string;
}

export function LiveBarcodeQrCard({
  name,
  sku,
  barcode,
  price,
  unitSymbol,
}: LiveBarcodeQrCardProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const storeName = useCatalogStore((s) => s.storeConfig?.storeName);

  const scanValue = (barcode || sku || "PREVIEW-SKU").trim();

  useEffect(() => {
    const payload = JSON.stringify({
      sku: sku || "AUTO",
      barcode: barcode || undefined,
      name: name || "Product",
      price: price || "0",
      unit: unitSymbol || "pcs",
      store: storeName || "Store POS",
    });

    QRCode.toDataURL(payload, {
      width: 140,
      margin: 1,
      color: { dark: "#09090b", light: "#ffffff" },
    })
      .then((url: string) => setQrDataUrl(url))
      .catch(() => undefined);
  }, [name, sku, barcode, price, unitSymbol, storeName]);

  const barcodeBars = useMemo(() => encodeCode128B(scanValue), [scanValue]);
  const totalModules = useMemo(() => {
    const last = barcodeBars[barcodeBars.length - 1];
    return last ? last.x + last.w + 4 : 100;
  }, [barcodeBars]);

  return (
    <Card className="p-3.5 bg-card border-border rounded-md space-y-2.5">
      <div className="flex items-center justify-between border-b border-border/60 pb-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
          <GoogleIcon name="qr_code_2" className="text-primary text-sm" />
          Live Barcode &amp; QR
        </span>
        <Badge variant="outline" className="font-mono text-[10px]">
          Code 128
        </Badge>
      </div>

      <div className="grid grid-cols-[1fr_auto] gap-2.5 items-center">
        {/* Live Code 128 Barcode */}
        <div className="p-2 rounded-md bg-white border border-border flex flex-col items-center justify-center min-w-0">
          <svg
            viewBox={`0 0 ${totalModules} 36`}
            className="w-full h-10"
            preserveAspectRatio="none"
            aria-label={`Barcode ${scanValue}`}
          >
            {barcodeBars.map((bar, idx) => (
              <rect key={idx} x={bar.x} y={0} width={bar.w} height={36} fill="#09090b" />
            ))}
          </svg>
          <span className="font-mono text-[10px] font-semibold text-zinc-900 tracking-widest mt-1 truncate max-w-full">
            {scanValue}
          </span>
        </div>

        {/* Live QR Code */}
        <div className="p-1.5 rounded-md bg-white border border-border shrink-0">
          {qrDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={qrDataUrl} alt="Live Product QR" className="h-14 w-14 object-contain" />
          ) : (
            <div className="h-14 w-14 flex items-center justify-center text-[9px] text-zinc-500">
              QR...
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
