import { Injectable, Logger, type OnModuleInit } from "@nestjs/common";
import * as path from "path";
import * as fs from "fs";
import * as QRCode from "qrcode";
import { parsePhoneNumberFromString, type CountryCode } from "libphonenumber-js";
import { db, eq, logMessageDispatch, storeSettings } from "@/database";
import { getWhatsappAuthDir } from "@/common/app-paths";

export type WhatsAppConnectionState = "DISCONNECTED" | "CONNECTING" | "QR_READY" | "CONNECTED";

interface BaileysSocketLike {
  ev: { on: (event: string, cb: (arg: Record<string, unknown>) => void) => void };
  sendMessage: (jid: string, content: { text: string } | { document: Buffer; mimetype: string; fileName: string; caption: string }) => Promise<unknown>;
  onWhatsApp?: (jid: string) => Promise<Array<{ exists?: boolean; jid?: string }>>;
  logout: () => Promise<void>;
  end: (err?: Error) => void;
  user?: { id?: string; name?: string };
}

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error(`${label} timed out after ${ms / 1000}s.`)), ms)),
  ]);
}

@Injectable()
export class WhatsAppService implements OnModuleInit {
  private readonly logger = new Logger(WhatsAppService.name);
  private socket: BaileysSocketLike | null = null;
  private status: WhatsAppConnectionState = "DISCONNECTED";
  private qrDataUrl: string | null = null;
  private connectedNumber: string | null = null;
  private connectedName: string | null = null;
  private jid: string | null = null;
  private connectedAt: string | null = null;
  private lastError: string | null = null;
  private reconnectAttempts = 0;
  private readonly authDir = getWhatsappAuthDir();

  onModuleInit() {
    if (fs.existsSync(path.join(this.authDir, "creds.json"))) {
      this.logger.log("Existing WhatsApp credentials found; auto-connecting...");
      void this.connect();
    }
  }

  getStatus() {
    return {
      status: this.status,
      qrDataUrl: this.qrDataUrl,
      connectedNumber: this.connectedNumber,
      connectedName: this.connectedName,
      jid: this.jid,
      connectedAt: this.connectedAt,
      lastError: this.lastError,
    };
  }

  async connect() {
    if (this.status === "CONNECTED" && this.socket) return this.getStatus();
    this.status = "CONNECTING";
    this.qrDataUrl = null;
    this.lastError = null;

    try {
      const baileys = await import("@whiskeysockets/baileys");
      const { state, saveCreds } = await baileys.useMultiFileAuthState(this.authDir);
      const { version } = await baileys.fetchLatestBaileysVersion();

      const sock = baileys.default({
        version,
        auth: state,
        printQRInTerminal: false,
        browser: baileys.Browsers.windows("Desktop"),
        syncFullHistory: false,
        markOnlineOnConnect: false,
        connectTimeoutMs: 20000,
        defaultQueryTimeoutMs: 15000,
      }) as unknown as BaileysSocketLike;

      this.socket = sock;

      sock.ev.on("creds.update", () => { void saveCreds().catch((e) => this.logger.error(e)); });
      sock.ev.on("connection.update", async (update) => {
        try {
          const qr = update.qr as string | undefined;
          const connection = update.connection as string | undefined;
          const lastDisconnect = update.lastDisconnect as { error?: { output?: { statusCode?: number }; message?: string } } | undefined;

          if (qr) {
            this.qrDataUrl = await QRCode.toDataURL(qr);
            this.status = "QR_READY";
            this.reconnectAttempts = 0;
          }
          if (connection === "open") {
            this.status = "CONNECTED";
            this.qrDataUrl = null;
            this.lastError = null;
            this.reconnectAttempts = 0;
            this.jid = sock.user?.id || null;
            this.connectedName = sock.user?.name || "WhatsApp Account";
            this.connectedNumber = sock.user?.id?.split(":")[0] || "Connected";
            this.connectedAt = new Date().toISOString();
          }
          if (connection === "close") {
            const statusCode = lastDisconnect?.error?.output?.statusCode;
            const loggedOut = statusCode === baileys.DisconnectReason.loggedOut || statusCode === 401;
            const badSession = statusCode === 405 || statusCode === 403;
            this.status = "DISCONNECTED";
            this.qrDataUrl = null;
            this.connectedNumber = null;
            this.connectedName = null;
            this.jid = null;
            this.connectedAt = null;
            this.socket = null;

            if (!loggedOut && !badSession && this.reconnectAttempts < 3) {
              this.reconnectAttempts += 1;
              this.logger.warn(`WhatsApp closed (code ${statusCode ?? "unknown"}); retry ${this.reconnectAttempts}/3...`);
              setTimeout(() => { void this.connect(); }, 2500);
            } else {
              this.reconnectAttempts = 0;
              this.lastError = `WhatsApp connection failed (code ${statusCode ?? "closed"}). Click Disconnect / Reset and scan a fresh QR code.`;
            }
          }
        } catch (err) {
          this.lastError = err instanceof Error ? err.message : "WhatsApp connection event failed";
          this.status = "DISCONNECTED";
          this.logger.error(this.lastError);
        }
      });
    } catch (err) {
      this.lastError = err instanceof Error ? err.message : "Failed to start WhatsApp client";
      this.status = "DISCONNECTED";
      this.logger.error(this.lastError);
    }

    return this.getStatus();
  }

  async disconnect() {
    try {
      if (this.socket) await this.socket.logout();
    } catch {
      // Ignore logout errors if already closed
    }
    this.socket = null;
    this.status = "DISCONNECTED";
    this.qrDataUrl = null;
    this.connectedNumber = null;
    if (fs.existsSync(this.authDir)) {
      fs.rmSync(this.authDir, { recursive: true, force: true });
    }
    return this.getStatus();
  }

  async sendMessage(
    phone: string,
    text: string,
    meta?: { customerId?: string; orderId?: string; attachment?: { buffer: Buffer; fileName: string; mimetype: string } }
  ) {
    if (this.status !== "CONNECTED" || !this.socket) {
      await logMessageDispatch({ customerId: meta?.customerId, orderId: meta?.orderId, channel: "WHATSAPP", recipient: phone, messageBody: text, status: "FAILED", errorMessage: "WhatsApp not connected" });
      throw new Error("WhatsApp is not connected. Pair your WhatsApp account in Settings > WhatsApp first.");
    }
    const [cfg] = await db.select({ defaultCountryCode: storeSettings.defaultCountryCode }).from(storeSettings).where(eq(storeSettings.isActive, true)).limit(1);
    const defaultCountry = (cfg?.defaultCountryCode || "PK") as CountryCode;
    const parsed = parsePhoneNumberFromString(phone.trim(), defaultCountry);
    const digits = parsed?.isValid() ? parsed.number.replace("+", "") : phone.replace(/[^0-9]/g, "");
    if (!digits || digits.length < 8) {
      await logMessageDispatch({ customerId: meta?.customerId, orderId: meta?.orderId, channel: "WHATSAPP", recipient: phone, messageBody: text, status: "FAILED", errorMessage: "Invalid phone number" });
      throw new Error(`Invalid phone number "${phone}". Include country code or configure default country in Settings.`);
    }

    let targetJid = `${digits}@s.whatsapp.net`;
    if (this.socket.onWhatsApp) {
      try {
        const lookup = await withTimeout(this.socket.onWhatsApp(digits), 8000, "WhatsApp number lookup");
        if (lookup && lookup.length > 0 && lookup[0].exists === false) {
          await logMessageDispatch({ customerId: meta?.customerId, orderId: meta?.orderId, channel: "WHATSAPP", recipient: `+${digits}`, messageBody: text, status: "FAILED", errorMessage: "Not registered on WhatsApp" });
          throw new Error(`Number +${digits} is not registered on WhatsApp.`);
        }
        if (lookup?.[0]?.jid) targetJid = lookup[0].jid;
      } catch (err) {
        if (err instanceof Error && err.message.includes("not registered")) throw err;
        this.logger.warn(`onWhatsApp lookup skipped: ${err instanceof Error ? err.message : String(err)}`);
      }
    }

    const payload = meta?.attachment
      ? { document: meta.attachment.buffer, mimetype: meta.attachment.mimetype, fileName: meta.attachment.fileName, caption: text }
      : { text };
    await withTimeout(this.socket.sendMessage(targetJid, payload), 20000, "WhatsApp sendMessage");
    await logMessageDispatch({ customerId: meta?.customerId, orderId: meta?.orderId, channel: "WHATSAPP", recipient: `+${digits}`, messageBody: meta?.attachment ? `${text} [PDF: ${meta.attachment.fileName}]` : text, status: "SENT", externalId: targetJid });
    return { success: true, jid: targetJid };
  }
}
