"use client";

import React from "react";
import { fetchWhatsappStatusAction } from "../actions";

export function useWhatsappConnection(): { isWhatsappConnected: boolean; isLoading: boolean } {
  const [state, setState] = React.useState<{ isWhatsappConnected: boolean; isLoading: boolean }>({
    isWhatsappConnected: false,
    isLoading: true,
  });

  React.useEffect(() => {
    let active = true;
    void fetchWhatsappStatusAction().then((res) => {
      if (!active) return;
      setState({
        isWhatsappConnected: Boolean(res.success && res.data?.status === "CONNECTED"),
        isLoading: false,
      });
    });
    return () => {
      active = false;
    };
  }, []);

  return state;
}

export function canSendWhatsapp(isWhatsappConnected: boolean, whatsappNumber?: string | null): boolean {
  return isWhatsappConnected && Boolean(whatsappNumber?.trim());
}
