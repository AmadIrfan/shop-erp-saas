"use server";

import { revalidatePath } from "next/cache";
import { apiClient, type ApiResponse } from "@/lib/api-client";
import { resolveAuditActor } from "@/features/products/actions/bulk-import-actions";
import type { MessageTemplateFormValues, MessageTemplateItem } from "../types";

export async function fetchMessageTemplatesAction(channel?: string): Promise<ApiResponse<MessageTemplateItem[]>> {
  const res = await apiClient.graphql<{ messageTemplates: MessageTemplateItem[] }>(
    `query MessageTemplates($channel: String) { messageTemplates(channel: $channel) }`,
    { channel: channel || undefined },
    { silent: true }
  );
  if (!res.success || !res.data?.messageTemplates) {
    return { success: false, error: res.success ? "Failed to load templates" : res.error };
  }
  return { success: true, data: res.data.messageTemplates };
}

export async function saveMessageTemplateAction(
  input: MessageTemplateFormValues & { id?: string }
): Promise<ApiResponse<MessageTemplateItem>> {
  const actor = await resolveAuditActor();
  const res = await apiClient.graphql<{ saveMessageTemplate: MessageTemplateItem }>(
    `mutation SaveMessageTemplate($input: JSON!) { saveMessageTemplate(input: $input) }`,
    { input: { ...input, performedBy: { id: actor.id, name: actor.name, role: actor.role } } }
  );
  if (!res.success || !res.data?.saveMessageTemplate) {
    return { success: false, error: res.success ? "Failed to save template" : res.error };
  }
  revalidatePath("/settings/templates");
  return { success: true, data: res.data.saveMessageTemplate };
}

export async function deleteMessageTemplateAction(id: string): Promise<ApiResponse<void>> {
  const actor = await resolveAuditActor();
  const res = await apiClient.graphql<{ deleteMessageTemplate: { id: string } }>(
    `mutation DeleteMessageTemplate($id: String!, $performedBy: JSON) { deleteMessageTemplate(id: $id, performedBy: $performedBy) }`,
    { id, performedBy: { id: actor.id, name: actor.name, role: actor.role } }
  );
  if (!res.success) return { success: false, error: res.error };
  revalidatePath("/settings/templates");
  return { success: true };
}
