"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { GoogleIcon } from "@/components/ui/google-icon";
import { showToast } from "@/lib/toast";
import type { ProductItem } from "@/features/products/types";

export interface ProductBarcodeTabProps {
  product: ProductItem;
}

export function ProductBarcodeTab({ product }: ProductBarcodeTabProps) {
  const [qrCodeUrl, setQrCodeUrl] = useState<string>("");

  useEffect(() => {
    async function generate() {
      try {
        const payload = JSON.stringify({
          sku: product.sku,
          barcode: product.barcode,
          name: product.name,
          price: product.price,
          uom: product.primaryUnit?.symbol || product.unit,
        });
        const dataUrl = await QRCode.toDataURL(payload, {
          width: 256,
          margin: 2,
          color: { dark: "#0f172a", light: "#ffffff" },
        });
        setQrCodeUrl(dataUrl);
      } catch {
        // Ignore generation error
      }
    }
    generate();
  }, [product]);

  const handlePrint = () => {
    window.print();
    showToast.success("Print dialog opened for product label");
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* 1. Scannable QR Code Card */}
      <Card className="p-6 bg-card border-border rounded-md shadow-2xs flex flex-col items-center justify-center text-center space-y-4">
        <div className="w-full flex items-center justify-between pb-3 border-b border-border/60">
          <div className="flex items-center gap-2">
            <GoogleIcon name="qr_code_2" className="text-primary text-xl" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
              High-Density 2D QR Label
            </h3>
          </div>
          <Button size="sm" variant="outline" onClick={handlePrint} className="h-7 text-xs gap-1 rounded-sm">
            <GoogleIcon name="print" className="text-xs" />
            <span>Print Label</span>
          </Button>
        </div>

        <div className="p-4 bg-white rounded-md border border-border shadow-xs">
          {qrCodeUrl ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={qrCodeUrl}
              alt={`QR Code for ${product.name}`}
              className="w-48 h-48 mx-auto"
            />
          ) : (
            <div className="w-48 h-48 flex items-center justify-center text-xs text-muted-foreground">
              Generating scannable QR...
            </div>
          )}
        </div>

        <div>
          <h4 className="text-sm font-bold text-foreground">{product.name}</h4>
          <p className="font-mono text-xs text-primary font-bold mt-0.5">SKU: {product.sku}</p>
          <p className="text-xs text-muted-foreground mt-1">Retail Price: <strong>Rs {product.price}</strong></p>
        </div>

        {qrCodeUrl && (
          <a
            href={qrCodeUrl}
            download={`QR-${product.sku}.png`}
            className="text-xs text-primary hover:underline flex items-center gap-1 font-medium"
          >
            <GoogleIcon name="download" className="text-sm" />
            <span>Download High-Res PNG</span>
          </a>
        )}
      </Card>

      {/* 2. Barcode Details & Scanner Specs */}
      <Card className="p-6 bg-card border-border rounded-md shadow-2xs space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-border/60">
          <GoogleIcon name="barcode_scanner" className="text-primary text-xl" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
            POS Barcode Scanner Configuration
          </h3>
        </div>

        <div className="space-y-3 text-xs">
          <div>
            <p className="text-muted-foreground text-[11px]">Primary Barcode String</p>
            <p className="font-mono text-base font-bold text-foreground mt-0.5">
              {product.barcode || "No Barcode Assigned"}
            </p>
          </div>

          <div>
            <p className="text-muted-foreground text-[11px]">SKU Alternate Scanner Key</p>
            <p className="font-mono text-sm font-semibold text-primary mt-0.5">{product.sku}</p>
          </div>

          <div className="p-3 bg-muted/40 rounded-md border border-border space-y-1.5">
            <p className="font-semibold text-foreground flex items-center gap-1">
              <GoogleIcon name="info" className="text-sm text-primary" />
              <span>Barcode Reader Setup:</span>
            </p>
            <p className="text-muted-foreground leading-relaxed text-[11px]">
              USB & Bluetooth barcode scanners reading either the <strong>Barcode</strong> or <strong>SKU code</strong> will automatically add this item into the POS cart with unit price <strong>Rs {product.price}</strong>.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}

