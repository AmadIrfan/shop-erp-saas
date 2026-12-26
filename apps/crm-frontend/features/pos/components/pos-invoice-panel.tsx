"use client";

import React from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LabeledField } from "@/components/ui/labeled-field";
import { GoogleIcon } from "@/components/ui/google-icon";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import type { PosCartItem, PosCustomerRecord } from "../types";
import type { PosCartSession } from "../utils/cart-utils";

export interface PosInvoicePanelProps {
  currencySymbol: string;
  activeOrderNumber?: string;
  draftTitle: string;
  customer: PosCustomerRecord | null;
  cart: PosCartItem[];
  cartSessions?: PosCartSession[];
  activeCartId?: string;
  subtotal: number;
  taxTotal: number;
  taxLabel?: string;
  discount: number;
  grandTotal: number;
  onSelectCartSession?: (id: string) => void;
  onAddCartSession?: () => void;
  onCloseCartSession?: (id: string) => void;
  onDraftTitleChange: (title: string) => void;
  onQtyChange: (productId: string, qty: number) => void;
  onPriceChange?: (productId: string, price: number) => void;
  onToggleUnit: (productId: string) => void;
  onRemoveItem: (productId: string) => void;
  onDiscountChange: (d: number) => void;
}

export function PosInvoicePanel({
  currencySymbol, activeOrderNumber, draftTitle, customer, cart, cartSessions = [], activeCartId,
  subtotal, taxTotal, taxLabel, discount, grandTotal,
  onSelectCartSession, onAddCartSession, onCloseCartSession,
  onDraftTitleChange, onQtyChange, onPriceChange, onToggleUnit, onRemoveItem, onDiscountChange,
}: PosInvoicePanelProps) {
  return (
    <Card className="p-3.5 bg-card border-border rounded-md space-y-2.5">
      {cartSessions.length > 0 && (
        <div data-tour="pos-carts" className="flex flex-wrap items-center gap-1 border-b border-border/60 pb-2">
          {cartSessions.map((s) => {
            const isActive = s.id === activeCartId;
            const count = isActive ? cart.length : s.cart.length;
            return (
              <div key={s.id} className="inline-flex items-center gap-0.5">
                <Button type="button" size="sm" variant={isActive ? "default" : "outline"} onClick={() => onSelectCartSession?.(s.id)} className="h-7 px-2 text-[11px]">
                  <span>{s.label}</span>
                  {count > 0 && <Badge variant="secondary" className="ml-1 px-1 py-0 text-[9px] font-mono">{count}</Badge>}
                </Button>
                {cartSessions.length > 1 && (
                  <Button type="button" variant="ghost" size="sm" onClick={() => onCloseCartSession?.(s.id)} className="h-6 w-5 p-0 text-muted-foreground">×</Button>
                )}
              </div>
            );
          })}
          {cartSessions.length < 3 && (
            <Button type="button" variant="ghost" size="sm" onClick={onAddCartSession} className="h-7 px-2 text-[11px]">
              <GoogleIcon name="add" className="text-xs" /><span>Cart</span>
            </Button>
          )}
        </div>
      )}

      <div className="space-y-2 border-b border-border/60 pb-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2"><GoogleIcon name="receipt_long" className="text-primary text-base" /><span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Invoice</span></div>
          <Badge variant="secondary" className="font-mono text-[10px]">{activeOrderNumber || "Auto 10-Digit #"}</Badge>
        </div>
        <LabeledField label="Invoice Name" optional>
          <Input value={draftTitle} onChange={(e) => onDraftTitleChange(e.target.value)} placeholder="Temporary name (auto: Untitled No. __)..." className="h-8 text-xs" />
        </LabeledField>
        {customer && (
          <div className="flex items-center justify-between px-2.5 py-1.5 rounded-md bg-muted/40 border border-border/60 text-[11px]">
            <span className="font-medium text-foreground truncate">{customer.name}{customer.phone ? ` • ${customer.phone}` : ""}</span>
            <Badge variant="outline" className="text-[9px]">Linked Customer</Badge>
          </div>
        )}
      </div>

      <div className="border border-border rounded-md overflow-hidden max-h-85 overflow-y-auto">
        <Table>
          <TableHeader><TableRow className="bg-muted/40"><TableHead className="text-[10px]">ITEM &amp; RATE</TableHead><TableHead className="text-[10px]">QTY</TableHead><TableHead className="text-[10px] text-right">TOTAL</TableHead><TableHead className="w-7"></TableHead></TableRow></TableHeader>
          <TableBody>
            {cart.length === 0 ? (
              <TableRow><TableCell colSpan={4} className="text-center py-8 text-xs text-muted-foreground">Select products on the left or press Ctrl+K to search</TableCell></TableRow>
            ) : (
              cart.map((item) => {
                const belowCost = (item.costPrice || 0) > 0 && item.unitPrice < (item.costPrice || 0);
                return (
                  <TableRow key={item.productId} className="text-xs">
                    <TableCell className="py-1.5">
                      <p className="font-medium text-foreground truncate max-w-35">{item.productName}</p>
                      <div className="flex items-center gap-1 mt-0.5">
                        <Input type="number" min={0} step="any" value={item.unitPrice} onChange={(e) => onPriceChange?.(item.productId, Math.max(0, Number(e.target.value) || 0))} className="h-6 w-20 px-1 font-mono text-[10px]" title="Override unit price" />
                        {item.allowLooseSale ? (
                          <Button type="button" variant="ghost" size="sm" onClick={() => onToggleUnit(item.productId)} className="h-5 px-1 text-[10px] font-mono">{item.unitSymbol}</Button>
                        ) : (
                          <span className="text-[10px] font-mono text-muted-foreground">/ {item.unitSymbol}</span>
                        )}
                        {belowCost && <Badge variant="destructive" className="text-[9px] px-1 py-0">Below Cost</Badge>}
                      </div>
                    </TableCell>
                    <TableCell className="py-1.5">
                      <div className="inline-flex items-center gap-0.5">
                        <Button type="button" variant="outline" size="sm" onClick={() => onQtyChange(item.productId, Math.max(0.01, Number((item.quantity - 1).toFixed(2))))} className="h-6 w-5 p-0 font-mono">-</Button>
                        <Input type="number" min={0.01} step="any" value={item.quantity} onChange={(e) => onQtyChange(item.productId, Math.max(0.01, Number(e.target.value) || 0.01))} className="h-6 w-11 text-center font-mono text-[11px] px-0.5" />
                        <Button type="button" variant="outline" size="sm" onClick={() => onQtyChange(item.productId, Number((item.quantity + 1).toFixed(2)))} className="h-6 w-5 p-0 font-mono">+</Button>
                      </div>
                    </TableCell>
                    <TableCell className="py-1.5 text-right font-mono font-semibold">{currencySymbol} {(item.quantity * item.unitPrice).toFixed(2)}</TableCell>
                    <TableCell className="py-1.5 text-right"><Button type="button" variant="ghost" size="sm" onClick={() => onRemoveItem(item.productId)} className="h-6 w-6 p-0 text-destructive"><GoogleIcon name="close" className="text-sm" /></Button></TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      <div className="space-y-1 text-xs pt-1 border-t border-border/60">
        <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span className="font-mono">{currencySymbol} {subtotal.toFixed(2)}</span></div>
        <div className="flex justify-between"><span className="text-muted-foreground">{taxLabel || "Tax"}</span><span className="font-mono">{currencySymbol} {taxTotal.toFixed(2)}</span></div>
        <div className="flex items-center justify-between gap-2"><span className="text-muted-foreground">Discount ({currencySymbol})</span><Input type="number" min={0} value={discount} onChange={(e) => onDiscountChange(Math.max(0, Number(e.target.value) || 0))} className="h-7 w-24 text-right font-mono text-xs" /></div>
        <div className="flex justify-between pt-1.5 border-t border-border font-bold text-base"><span>Grand Total</span><span className="font-mono text-primary">{currencySymbol} {grandTotal.toFixed(2)}</span></div>
      </div>
    </Card>
  );
}
