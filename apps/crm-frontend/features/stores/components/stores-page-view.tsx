"use client";

import React from "react";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GoogleIcon } from "@/components/ui/google-icon";
import { FormikInput } from "@/components/ui/formik-field";
import { FormikSelect } from "@/components/ui/formik-select";
import { FormikTextarea } from "@/components/ui/formik-textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { PageBackButton } from "@/components/page-back-button";
import { apiClient } from "@/lib/api-client";
import { ROUTES } from "@/lib/routes";
import {
  fetchAllStoresAction,
  saveStoreLocationAction,
  toggleStoreLocationStatusAction,
  type StoreLocationRecord,
} from "../actions";

interface StoresViewState {
  stores: StoreLocationRecord[];
  dialogOpen: boolean;
  editing: StoreLocationRecord | null;
}

const STORE_TYPES = [
  { value: "STORE", label: "Retail Store / Counter" },
  { value: "WAREHOUSE", label: "Warehouse / Bulk Store" },
  { value: "SHOWROOM", label: "Display Showroom" },
];

const storeValidationSchema = Yup.object({
  name: Yup.string().trim().required("Store name is required"),
  code: Yup.string().trim().required("Store code is required"),
});

export function StoresPageView({ initialStores }: { initialStores: StoreLocationRecord[] }) {
  const router = useRouter();
  const [state, setState] = React.useState<StoresViewState>({
    stores: initialStores,
    dialogOpen: false,
    editing: null,
  });

  const refreshStores = async () => {
    const res = await fetchAllStoresAction();
    if (res.success && res.data) {
      setState((p) => ({ ...p, stores: res.data! }));
    }
  };

  return (
    <div className="max-w-7xl mx-auto w-full space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-card border border-border rounded-md px-4 py-3">
        <div className="flex items-center gap-3">
          <PageBackButton href={ROUTES.DASHBOARD} label="Dashboard" />
          <div>
            <h1 className="text-base font-bold text-foreground flex items-center gap-2">
              <GoogleIcon name="storefront" className="text-primary text-lg" />
              Stores &amp; Stock Locations
            </h1>
            <p className="text-xs text-muted-foreground">
              Configure dynamic stores stored in PostgreSQL for product stock allocation.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => router.push(ROUTES.SHORTCUTS)}>
            <GoogleIcon name="keyboard" className="text-sm" />
            <span>Update Shortcuts</span>
          </Button>
          <Button type="button" size="sm" onClick={() => setState((p) => ({ ...p, dialogOpen: true, editing: null }))}>
            <GoogleIcon name="add" className="text-sm" />
            <span>Add Store</span>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {state.stores.length === 0 ? (
          <Card className="col-span-full p-8 text-center text-xs text-muted-foreground">
            No stores found in PostgreSQL. Click &quot;Add Store&quot; to create one.
          </Card>
        ) : (
          state.stores.map((store) => (
            <Card key={store.id} className="p-4 bg-card border-border rounded-md space-y-3 flex flex-col justify-between">
              <div className="space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-foreground truncate">
                      {store.name.replace(/Godown/gi, "Store")}
                    </p>
                    <p className="text-[11px] font-mono text-muted-foreground">{store.code || "—"}</p>
                  </div>
                  <Badge variant={store.isActive ? "secondary" : "outline"} className="text-[10px]">
                    {store.isActive ? "Active" : "Inactive"}
                  </Badge>
                </div>
                {store.description && (
                  <p className="text-xs text-muted-foreground line-clamp-2">{store.description}</p>
                )}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-border/60">
                <Badge variant="outline" className="text-[10px] font-mono">{store.type || "STORE"}</Badge>
                <div className="flex items-center gap-1.5">
                  <Button type="button" variant="outline" size="sm" onClick={() => setState((p) => ({ ...p, dialogOpen: true, editing: store }))}>
                    Edit
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={async () => {
                      const res = await apiClient.execute(() => toggleStoreLocationStatusAction(store.id, !store.isActive), {
                        loadingMessage: "Updating store...",
                        successMessage: "Store status updated",
                      });
                      if (res.success) await refreshStores();
                    }}
                  >
                    {store.isActive ? "Disable" : "Enable"}
                  </Button>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      <Dialog open={state.dialogOpen} onOpenChange={(open) => !open && setState((p) => ({ ...p, dialogOpen: false }))}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{state.editing ? "Edit Store Location" : "Add New Store Location"}</DialogTitle>
          </DialogHeader>
          <Formik
            enableReinitialize
            validationSchema={storeValidationSchema}
            initialValues={{
              name: state.editing?.name || "",
              code: state.editing?.code || "",
              type: state.editing?.type || "STORE",
              description: state.editing?.description || "",
            }}
            onSubmit={async (values, { setSubmitting }) => {
              const res = await apiClient.execute(
                () => saveStoreLocationAction({ id: state.editing?.id, ...values }),
                { loadingMessage: "Saving store...", successMessage: "Store saved to PostgreSQL" }
              );
              setSubmitting(false);
              if (res.success) {
                setState((p) => ({ ...p, dialogOpen: false, editing: null }));
                await refreshStores();
              }
            }}
          >
            {({ isSubmitting }) => (
              <Form className="space-y-3">
                <FormikInput name="name" label="Store Name *" placeholder="e.g. Main Store, Branch 1" />
                <FormikInput name="code" label="Store Code *" placeholder="e.g. MAIN_STORE" />
                <FormikSelect name="type" label="Store Type" options={STORE_TYPES} triggerClassName="h-9 text-xs" />
                <FormikTextarea name="description" label="Description / Address" placeholder="Location details..." rows={3} />
                <DialogFooter>
                  <Button type="button" variant="outline" size="sm" onClick={() => setState((p) => ({ ...p, dialogOpen: false }))}>Cancel</Button>
                  <Button type="submit" size="sm" disabled={isSubmitting}>{isSubmitting ? "Saving..." : "Save Store"}</Button>
                </DialogFooter>
              </Form>
            )}
          </Formik>
        </DialogContent>
      </Dialog>
    </div>
  );
}
