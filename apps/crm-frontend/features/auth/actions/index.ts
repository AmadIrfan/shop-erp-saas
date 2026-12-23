"use server";

import { cookies } from "next/headers";
import { apiClient } from "@/lib/api-client";
import { handleServerError, type ServerActionResult } from "@/lib/error-handler";
import type { AuthUserSession } from "../types";

const SESSION_COOKIE_NAME = "shop_session";

export async function checkIdentifierAction(
  identifier: string
): Promise<ServerActionResult<{ exists: boolean; name?: string }>> {
  try {
    const res = await apiClient.graphql<{ checkIdentifier: { exists: boolean; name?: string } }>(
      `mutation CheckIdentifier($identifier: String!) {
        checkIdentifier(identifier: $identifier) { exists name }
      }`,
      { identifier: identifier.trim().toLowerCase() },
      { silent: true }
    );

    if (!res.success || !res.data?.checkIdentifier) {
      return {
        success: false,
        error: !res.success ? res.error : "We cannot find an account with that email address",
      };
    }

    return { success: true, data: res.data.checkIdentifier };
  } catch (error) {
    return handleServerError(error, "Failed to verify identifier");
  }
}

export async function signInAction(
  payload: { identifier: string; password: string }
): Promise<ServerActionResult<AuthUserSession>> {
  try {
    const res = await apiClient.graphql<{ login: AuthUserSession }>(
      `mutation Login($identifier: String!, $password: String!) {
        login(identifier: $identifier, password: $password) { id name email role }
      }`,
      {
        identifier: payload.identifier.trim().toLowerCase(),
        password: payload.password,
      },
      { silent: true }
    );

    if (!res.success || !res.data?.login) {
      return {
        success: false,
        error: !res.success ? res.error : "Incorrect password. Please try again.",
      };
    }

    const sessionData = res.data.login;
    const cookieStore = await cookies();
    cookieStore.set(SESSION_COOKIE_NAME, JSON.stringify(sessionData), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return {
      success: true,
      data: sessionData,
      message: `Welcome back, ${sessionData.name}!`,
    };
  } catch (error) {
    return handleServerError(error, "Sign in failed");
  }
}

export async function getCurrentSessionAction(): Promise<AuthUserSession | null> {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME);
    if (!sessionCookie?.value) return null;
    return JSON.parse(sessionCookie.value) as AuthUserSession;
  } catch {
    return null;
  }
}

export async function signOutAction(): Promise<ServerActionResult<void>> {
  try {
    const cookieStore = await cookies();
    cookieStore.delete(SESSION_COOKIE_NAME);
    return { success: true, message: "Signed out successfully." };
  } catch (error) {
    return handleServerError(error, "Sign out failed");
  }
}

export async function resetPasswordWithPinAction(payload: {
  identifier: string;
  pinCode: string;
  newPassword: string;
}): Promise<ServerActionResult<{ reset: boolean }>> {
  try {
    const res = await apiClient.graphql<{ resetPasswordWithPin: { reset: boolean } }>(
      `mutation ResetPasswordWithPin($identifier: String!, $pinCode: String!, $newPassword: String!) {
        resetPasswordWithPin(identifier: $identifier, pinCode: $pinCode, newPassword: $newPassword) { reset }
      }`,
      {
        identifier: payload.identifier.trim().toLowerCase(),
        pinCode: payload.pinCode,
        newPassword: payload.newPassword,
      },
      { silent: true }
    );

    if (!res.success) {
      return { success: false, error: res.error };
    }

    return {
      success: true,
      data: { reset: true },
      message: "Master password successfully updated! Please sign in with your new password.",
    };
  } catch (error) {
    return handleServerError(error, "Password reset failed");
  }
}

export async function verifyUserPinAction(
  userId: string,
  pinCode: string
): Promise<ServerActionResult<{ unlocked: boolean; unlockedBy: string }>> {
  try {
    const res = await apiClient.graphql<{ verifyUserPin: { unlocked: boolean; unlockedBy: string } }>(
      `mutation VerifyUserPin($userId: String!, $pinCode: String!) {
        verifyUserPin(userId: $userId, pinCode: $pinCode)
      }`,
      { userId, pinCode },
      { silent: true }
    );
    if (!res.success || !res.data?.verifyUserPin?.unlocked) {
      return { success: false, error: !res.success ? res.error : "Invalid POS PIN" };
    }
    return { success: true, data: res.data.verifyUserPin };
  } catch (error) {
    return handleServerError(error, "Invalid POS PIN");
  }
}
