"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { GoogleIcon } from "@/components/ui/google-icon";
import { useCatalogStore } from "@/stores/use-catalog-store";
import type { ProductItem } from "../types";

export interface ProductQrDialogProps {
  isOpen: boolean;
  onClose: () => void;
  product: ProductItem | null;
}

export function ProductQrDialog({ isOpen, onClose, product }: ProductQrDialogProps) {
  const [qrCodeUrl, setQrCodeUrl] = useState<string>("");
  const storeName = useCatalogStore((s) => s.storeConfig?.storeName);

  useEffect(() => {
    if (!product) return;
    const qrPayload = JSON.stringify({
      sku: product.sku,
      name: product.name,
      price: product.price,
      unit: product.primaryUnit?.symbol || product.unit,
      store: storeName || "Store POS",
    });

    QRCode.toDataURL(qrPayload, {
      width: 240,
      margin: 1,
      color: { dark: "#000000", light: "#ffffff" },
    })
      .then((url: string) => setQrCodeUrl(url))
      .catch((err: unknown) => {
        console.error("Failed to generate QR code:", err);
      });
  }, [product]);

  if (!product) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <GoogleIcon name="qr_code_2" className="text-primary text-xl" />
            Product QR & Label
          </DialogTitle>
          <DialogDescription>
            High-density scannable QR code for POS barcode readers and inventory audit.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col items-center justify-center p-4 bg-muted/30 border border-border rounded-md text-center">
          {qrCodeUrl ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={qrCodeUrl}
              alt={`QR code for ${product.name}`}
              className="w-48 h-48 bg-white p-2 rounded-sm border border-border shadow-sm mb-3"
            />
          ) : (
            <div className="w-48 h-48 flex items-center justify-center bg-muted text-xs text-muted-foreground rounded-sm">
              Generating QR...
            </div>
          )}

          <h3 className="font-semibold text-base text-foreground">{product.name}</h3>
          <p className="font-mono text-xs text-primary font-bold tracking-wider mt-0.5">
            SKU: {product.sku}
          </p>

          <div className="flex items-center gap-3 text-xs text-muted-foreground mt-2">
            <span>
              Price: <strong className="text-foreground">Rs {product.price}</strong>
            </span>
            <span>•</span>
            <span>
              Unit: <strong className="text-foreground">{product.primaryUnit?.name || product.unit}</strong>
            </span>
          </div>

          {product.specifications?.dimensionLabel && (
            <p className="text-xs text-muted-foreground mt-1 bg-background px-2 py-0.5 rounded-sm border border-border/60">
              Dimensions: {product.specifications.dimensionLabel}
            </p>
          )}
        </div>

        <DialogFooter className="flex items-center justify-between sm:justify-between w-full">
          <Button variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
          <Button size="sm" onClick={handlePrint} className="gap-1.5">
            <GoogleIcon name="print" className="text-base" />
            Print Label
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

