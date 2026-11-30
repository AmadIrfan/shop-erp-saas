"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GoogleIcon } from "@/components/ui/google-icon";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { PageBackButton } from "@/components/page-back-button";
import { apiClient } from "@/lib/api-client";
import { ROUTES } from "@/lib/routes";
import { fetchAllUnitsAction, toggleUnitStatusAction, type UnitRecord } from "../actions";
import { UnitFormDialog } from "./unit-form-dialog";
import { UnitMigrateDialog } from "./unit-migrate-dialog";

interface UnitsPageState {
  units: UnitRecord[];
  formOpen: boolean;
  editing: UnitRecord | null;
  migrating: UnitRecord | null;
}

export function UnitsPageView({ initialUnits }: { initialUnits: UnitRecord[] }) {
  const router = useRouter();
  const [state, setState] = React.useState<UnitsPageState>({
    units: initialUnits,
    formOpen: false,
    editing: null,
    migrating: null,
  });

  const refresh = async () => {
    const res = await fetchAllUnitsAction();
    if (res.success && res.data) setState((p) => ({ ...p, units: res.data! }));
  };

  return (
    <div className="max-w-7xl mx-auto w-full space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-card border border-border rounded-md px-4 py-3">
        <div className="flex items-center gap-3">
          <PageBackButton href={ROUTES.DASHBOARD} label="Dashboard" />
          <div>
            <h1 className="text-base font-bold text-foreground flex items-center gap-2">
              <GoogleIcon name="straighten" className="text-primary text-lg" />
              Stock Units &amp; Conversion Migration
            </h1>
            <p className="text-xs text-muted-foreground">
              Create, deactivate, migrate products between units, and safely delete unused UOMs.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => router.push(ROUTES.SHORTCUTS)}>
            <GoogleIcon name="keyboard" className="text-sm" />
            <span>Update Shortcuts</span>
          </Button>
          <Button type="button" size="sm" onClick={() => setState((p) => ({ ...p, formOpen: true, editing: null }))}>
            <GoogleIcon name="add" className="text-sm" />
            <span>Add Unit</span>
          </Button>
        </div>
      </div>

      <Card className="border-border bg-card rounded-md overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent h-9">
              <TableHead className="text-xs font-bold">Code</TableHead>
              <TableHead className="text-xs font-bold">Name</TableHead>
              <TableHead className="text-xs font-bold">Symbol</TableHead>
              <TableHead className="text-xs font-bold">Category</TableHead>
              <TableHead className="text-xs font-bold">Decimal</TableHead>
              <TableHead className="text-right text-xs font-bold">Products</TableHead>
              <TableHead className="text-xs font-bold">Status</TableHead>
              <TableHead className="w-12 text-right text-xs font-bold">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {state.units.map((u) => (
              <TableRow key={u.id} className="h-10 hover:bg-muted/30">
                <TableCell className="py-1.5 font-mono text-xs font-bold text-primary">{u.code}</TableCell>
                <TableCell className="py-1.5 text-xs font-medium text-foreground">{u.name}</TableCell>
                <TableCell className="py-1.5"><Badge variant="secondary" className="font-mono text-[10px]">{u.symbol}</Badge></TableCell>
                <TableCell className="py-1.5 text-xs text-muted-foreground">{u.category}</TableCell>
                <TableCell className="py-1.5 text-xs">{u.allowDecimal ? "Yes" : "No"}</TableCell>
                <TableCell className="py-1.5 text-right font-mono text-xs">{u.productCount}</TableCell>
                <TableCell className="py-1.5">
                  <Badge variant={u.isActive ? "secondary" : "outline"} className="text-[10px]">
                    {u.isActive ? "Active" : "Inactive"}
                  </Badge>
                </TableCell>
                <TableCell className="py-1.5 text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button type="button" variant="ghost" size="icon"><GoogleIcon name="more_vert" className="text-base" /></Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => setState((p) => ({ ...p, formOpen: true, editing: u }))} className="gap-2 cursor-pointer">
                        <GoogleIcon name="edit" className="text-sm text-primary" /><span>Edit Unit</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={async () => {
                          const res = await apiClient.execute(() => toggleUnitStatusAction(u.id, !u.isActive), {
                            loadingMessage: "Updating status...",
                            successMessage: "Unit status updated",
                          });
                          if (res.success) await refresh();
                        }}
                        className="gap-2 cursor-pointer"
                      >
                        <GoogleIcon name="sync_alt" className="text-sm text-primary" />
                        <span>{u.isActive ? "Deactivate" : "Activate"}</span>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => setState((p) => ({ ...p, migrating: u }))} className="gap-2 cursor-pointer text-destructive focus:text-destructive">
                        <GoogleIcon name="delete" className="text-sm" /><span>Migrate &amp; Delete</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      <UnitFormDialog isOpen={state.formOpen} editing={state.editing} onClose={() => setState((p) => ({ ...p, formOpen: false, editing: null }))} onSaved={refresh} />
      <UnitMigrateDialog unit={state.migrating} allUnits={state.units} onClose={() => setState((p) => ({ ...p, migrating: null }))} onDone={refresh} />
    </div>
  );
}
