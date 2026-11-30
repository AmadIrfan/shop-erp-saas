import React from "react";
import { toast } from "sonner";
import { CustomToast, type ToastVariant } from "@/components/ui/custom-toast";

export interface ToastOptions {
  description?: string;
  id?: string | number;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

function renderToast(variant: ToastVariant, message: string, options?: ToastOptions): string | number {
  if (typeof window === "undefined") {
    return options?.id ?? 0;
  }

  return toast.custom(
    (id) => (
      <CustomToast
        id={id}
        variant={variant}
        message={message}
        description={options?.description}
        action={options?.action}
        onDismiss={() => toast.dismiss(id)}
      />
    ),
    {
      id: options?.id,
      duration: variant === "loading" ? Infinity : options?.duration ?? 3500,
    }
  );
}

export const showToast = {
  success(message: string, options?: ToastOptions): string | number {
    return renderToast("success", message, options);
  },
  error(message: string, options?: ToastOptions): string | number {
    return renderToast("error", message, options);
  },
  warning(message: string, options?: ToastOptions): string | number {
    return renderToast("warning", message, options);
  },
  info(message: string, options?: ToastOptions): string | number {
    return renderToast("info", message, options);
  },
  loading(message: string, options?: ToastOptions): string | number {
    return renderToast("loading", message, options);
  },
  dismiss(id?: string | number): void {
    if (typeof window === "undefined") return;
    toast.dismiss(id);
  },
};

