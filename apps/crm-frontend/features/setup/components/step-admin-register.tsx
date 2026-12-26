import * as React from "react";
import { FormikInput } from "@/components/ui/formik-field";
import { DynamicIcon } from "@/components/ui/app-icon";
import { GoogleIcon } from "@/components/ui/google-icon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import type { SetupStepProps } from "../types";

interface AdminRegisterState {
  showAddCustom: boolean;
  customName: string;
}

const INITIAL_ADMIN_STATE: AdminRegisterState = {
  showAddCustom: false,
  customName: "",
};

export function StepAdminRegister({
  values,
  setFieldValue,
  dbPaymentMethods,
}: SetupStepProps) {
  const [state, setState] = React.useState<AdminRegisterState>(INITIAL_ADMIN_STATE);

  const togglePaymentMethod = (code: string) => {
    const current = values.enabledPaymentMethodCodes || [];
    if (current.includes(code)) {
      setFieldValue(
        "enabledPaymentMethodCodes",
        current.filter((c) => c !== code)
      );
    } else {
      setFieldValue("enabledPaymentMethodCodes", [...current, code]);
    }
  };

  const handleAddCustomMethod = () => {
    const trimmed = state.customName.trim();
    if (!trimmed) return;
    const code = trimmed.toUpperCase().replace(/[^A-Z0-9]/g, "_");
    const current = values.enabledPaymentMethodCodes || [];
    if (!current.includes(code)) {
      setFieldValue("enabledPaymentMethodCodes", [...current, code]);
    }
    setState({ showAddCustom: false, customName: "" });
  };

  return (
    <div className="space-y-5 animate-in fade-in-50 duration-300">
      <div className="space-y-1">
        <h2 className="text-base font-bold text-foreground flex items-center gap-2">
          <GoogleIcon name="shield_person" className="text-emerald-400 text-lg" />
          <span>Shop Owner / Cashier & Billing Terminal</span>
        </h2>
        <p className="text-xs text-muted-foreground">
          Master owner credentials, login email, and primary counter register setup.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <FormikInput
          name="ownerName"
          label="Owner / Cashier Full Name *"
          placeholder="e.g. Muhammad Yasir, Tariq Mahmood"
        />
        <FormikInput
          name="ownerEmail"
          type="email"
          label="Master Login Email *"
          placeholder="owner@pos.pk"
          description="Login credentials for cloud backup and management"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="sm:col-span-1">
          <FormikInput
            name="ownerPin"
            label="Cashier Quick PIN *"
            placeholder="1234"
            description="4-6 digit fast POS unlock PIN"
          />
        </div>
        <div className="sm:col-span-1">
          <FormikInput
            name="registerCode"
            label="Terminal / Counter Code *"
            placeholder="POS-01"
          />
        </div>
        <div className="sm:col-span-1">
          <FormikInput
            name="registerName"
            label="Terminal Name *"
            placeholder="Main Counter - Cash & Raast"
          />
        </div>
      </div>

      {/* Dynamic Payment Method Toggles Loaded from PostgreSQL */}
      <div className="space-y-2.5 pt-2 border-t border-border/60">
        <div className="flex items-center justify-between">
          <div>
            <Label className="text-xs font-semibold text-foreground block">
              Active Payment Tenders (From PostgreSQL: payment_methods) *
            </Label>
            <p className="text-[11px] text-muted-foreground">
              Select which tenders cashiers can accept at the billing counter.
            </p>
          </div>
          <Badge variant="secondary" className="text-[10px] text-muted-foreground font-mono">
            {dbPaymentMethods.length} Tenders in DB
          </Badge>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {dbPaymentMethods.map((pm) => {
            const isChecked = (values.enabledPaymentMethodCodes || []).includes(pm.code);
            return (
              <Button
                type="button"
                variant="outline"
                key={pm.code}
                onClick={() => togglePaymentMethod(pm.code)}
                className={`h-auto p-2.5 rounded-md border justify-start text-xs flex items-center gap-2 transition-all ${
                  isChecked
                    ? "bg-indigo-600/15 border-indigo-500 text-foreground ring-1 ring-indigo-500/50"
                    : "bg-card/40 border-border/50 text-muted-foreground opacity-60"
                }`}
              >
                <DynamicIcon name={pm.icon || "payments"} className="text-indigo-400 text-lg shrink-0" />
                <span className="font-medium text-[11px] truncate">{pm.displayName}</span>
              </Button>
            );
          })}
        </div>

        {/* Custom Payment Tender Add Field */}
        {state.showAddCustom ? (
          <div className="p-3 rounded-md border border-border bg-card/60 flex items-center gap-2">
            <Input
              type="text"
              placeholder="e.g. Bank Alfalah QR, Sadapay Merchant"
              value={state.customName}
              onChange={(e) => setState({ ...state, customName: e.target.value })}
              className="h-8 text-xs font-mono"
            />
            <Button
              type="button"
              size="sm"
              onClick={handleAddCustomMethod}
              className="h-8 text-xs px-3"
            >
              Add
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setState({ showAddCustom: false, customName: "" })}
              className="h-8 text-xs px-2"
            >
              Cancel
            </Button>
          </div>
        ) : (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setState({ ...state, showAddCustom: true })}
            className="text-[11px] h-7 gap-1 text-muted-foreground hover:text-foreground"
          >
            <GoogleIcon name="add" className="text-xs" />
            <span>Add Custom Payment Tender</span>
          </Button>
        )}
      </div>
    </div>
  );
}
