"use client";

import React from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GoogleIcon } from "@/components/ui/google-icon";
import { uploadLocalMediaDataUrl } from "@/lib/media-upload";
import type { ProductImageItem } from "../types";

export interface ProductImagesSectionProps {
  images: ProductImageItem[];
  onChange: (next: ProductImageItem[]) => void;
}

interface ImagesSectionState {
  urlDraft: string;
}

const MAX_IMAGES = 6;

function isSafeImageUrl(url: string): boolean {
  return /^https?:\/\/.+/i.test(url.trim());
}

function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read image file"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image file"));
      img.onload = () => {
        const maxDim = 640;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Canvas unavailable"));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/webp", 0.8));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function ProductImagesSection({ images, onChange }: ProductImagesSectionProps) {
  const [state, setState] = React.useState<ImagesSectionState>({ urlDraft: "" });
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const remaining = MAX_IMAGES - images.length;
    if (remaining <= 0) {
      toast.info(`Maximum ${MAX_IMAGES} images allowed per product.`);
      return;
    }

    const picked = Array.from(files).slice(0, remaining);
    const added: ProductImageItem[] = [];
    for (const file of picked) {
      if (!/^image\/(png|jpeg|jpg|webp|gif)$/i.test(file.type)) {
        toast.error(`Skipped "${file.name}": only PNG, JPG, WebP, or GIF allowed.`);
        continue;
      }
      try {
        const dataUrl = await compressImageFile(file);
        const savedUrl = await uploadLocalMediaDataUrl(dataUrl, "products");
        if (!savedUrl) continue;
        added.push({
          id: crypto.randomUUID(),
          url: savedUrl,
          alt: file.name,
          isPrimary: images.length === 0 && added.length === 0,
        });
      } catch {
        toast.error(`Could not process "${file.name}".`);
      }
    }
    if (added.length > 0) onChange([...images, ...added]);
  };

  const handleAddUrl = () => {
    const trimmed = state.urlDraft.trim();
    if (!isSafeImageUrl(trimmed)) {
      toast.error("Enter a valid http:// or https:// image URL.");
      return;
    }
    if (images.length >= MAX_IMAGES) {
      toast.info(`Maximum ${MAX_IMAGES} images allowed.`);
      return;
    }
    onChange([...images, { id: crypto.randomUUID(), url: trimmed, isPrimary: images.length === 0 }]);
    setState({ urlDraft: "" });
  };

  const setPrimary = (id: string) => {
    onChange(images.map((img) => ({ ...img, isPrimary: img.id === id })));
  };

  const removeImage = (id: string) => {
    const filtered = images.filter((img) => img.id !== id);
    if (filtered.length > 0 && !filtered.some((i) => i.isPrimary)) {
      filtered[0] = { ...filtered[0], isPrimary: true };
    }
    onChange(filtered);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          multiple
          className="hidden"
          onChange={(e) => {
            void handleFiles(e.target.files);
            e.target.value = "";
          }}
        />
        <Button type="button" variant="outline" size="sm" onClick={() => fileInputRef.current?.click()} className="h-8 text-xs gap-1.5 shrink-0">
          <GoogleIcon name="add_photo_alternate" className="text-sm text-primary" />
          <span>Upload Images ({images.length}/{MAX_IMAGES})</span>
        </Button>

        <div className="flex items-center gap-1.5 flex-1">
          <Input
            value={state.urlDraft}
            placeholder="Or paste optional https:// image URL..."
            className="h-8 text-xs flex-1"
            onChange={(e) => setState({ urlDraft: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAddUrl();
              }
            }}
          />
          <Button type="button" variant="outline" size="sm" onClick={handleAddUrl} className="h-8 text-xs px-2.5">
            Add URL
          </Button>
        </div>
      </div>

      {images.length === 0 ? (
        <div className="border border-dashed border-border rounded-md p-3 bg-muted/20 text-xs text-muted-foreground flex items-center gap-2">
          <GoogleIcon name="image" className="text-base text-muted-foreground/70" />
          <span>Optional: Upload up to 6 photos or leave blank to use the category icon placeholder.</span>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
          {images.map((img) => (
            <div key={img.id} className={`relative group rounded-md border overflow-hidden bg-muted/30 aspect-square ${img.isPrimary ? "border-primary ring-1 ring-primary/40" : "border-border"}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.url} alt={img.alt || "Product"} className="w-full h-full object-cover" />
              <div className="absolute inset-x-0 bottom-0 bg-background/85 backdrop-blur-xs px-1 py-0.5 flex items-center justify-between gap-1 opacity-95">
                <Button type="button" variant="link" onClick={() => setPrimary(img.id)}>
                  {img.isPrimary ? "★ Primary" : "Set Primary"}
                </Button>
                <Button type="button" variant="ghost" size="icon" onClick={() => removeImage(img.id)} title="Remove image">
                  <GoogleIcon name="close" className="text-xs" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
