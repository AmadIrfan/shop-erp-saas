"use server";

import { revalidatePath } from "next/cache";
import { apiClient } from "@/lib/api-client";
import { handleServerError, type ServerActionResult } from "@/lib/error-handler";

export interface EmailAccountRecord {
  id: string;
  label: string;
  provider: "GOOGLE_SMTP" | "CUSTOM_SMTP" | "IMAP";
  emailAddress: string;
  smtpHost: string;
  smtpPort: number;
  imapHost?: string | null;
  imapPort?: number | null;
  envPasswordKey: string;
  isDefault: boolean;
  isEnabled: boolean;
}

export async function fetchEmailAccountsAction(): Promise<ServerActionResult<EmailAccountRecord[]>> {
  try {
    const res = await apiClient.graphql<{ emailAccounts: EmailAccountRecord[] }>(
      `query EmailAccounts { emailAccounts }`,
      undefined,
      { silent: true }
    );
    if (!res.success || !res.data?.emailAccounts) {
      return { success: false, error: !res.success ? res.error : "Failed to load email accounts" };
    }
    return { success: true, data: res.data.emailAccounts };
  } catch (error) {
    return handleServerError(error, "Failed to load email accounts");
  }
}

export async function saveEmailAccountAction(input: {
  id?: string;
  label: string;
  provider: "GOOGLE_SMTP" | "CUSTOM_SMTP" | "IMAP";
  emailAddress: string;
  smtpHost: string;
  smtpPort: number;
  imapHost?: string;
  imapPort?: number;
  envPasswordKey: string;
  isDefault?: boolean;
  isEnabled?: boolean;
}): Promise<ServerActionResult<EmailAccountRecord>> {
  try {
    const res = await apiClient.graphql<{ saveEmailAccount: EmailAccountRecord }>(
      `mutation SaveEmailAccount($input: JSON!) { saveEmailAccount(input: $input) }`,
      { input },
      { silent: true }
    );
    if (!res.success || !res.data?.saveEmailAccount) {
      return { success: false, error: !res.success ? res.error : "Failed to save email account" };
    }
    revalidatePath("/settings/email");
    return { success: true, data: res.data.saveEmailAccount };
  } catch (error) {
    return handleServerError(error, "Failed to save email account");
  }
}

export async function deleteEmailAccountAction(id: string): Promise<ServerActionResult<EmailAccountRecord>> {
  try {
    const res = await apiClient.graphql<{ deleteEmailAccount: EmailAccountRecord }>(
      `mutation DeleteEmailAccount($id: String!) { deleteEmailAccount(id: $id) }`,
      { id },
      { silent: true }
    );
    if (!res.success || !res.data?.deleteEmailAccount) {
      return { success: false, error: !res.success ? res.error : "Failed to remove email account" };
    }
    revalidatePath("/settings/email");
    return { success: true, data: res.data.deleteEmailAccount };
  } catch (error) {
    return handleServerError(error, "Failed to remove email account");
  }
}
