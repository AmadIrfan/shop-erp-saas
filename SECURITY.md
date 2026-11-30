# Security Policy

## Supported Versions

We actively provide security patches for the following versions:

| Version | Supported          |
| ------- | ------------------ |
| 1.x.x   | :white_check_mark: |
| < 1.0   | :x:                |

## Reporting a Vulnerability

The security and privacy of store data, transactions, and credentials are our top priority. If you believe you have discovered a vulnerability in Shop POS:

1. **Do Not File a Public Issue**: Please do not publish security vulnerabilities in public GitHub issues, discussions, or social media.
2. **Private Disclosure**: Submit a confidential report describing the vulnerability, proof of concept (PoC), and affected components via **GitHub Private Vulnerability Reporting** (`Security` tab -> `Report a vulnerability`) or by contacting the repository maintainers directly.
3. **Response Timeline**:
   - Initial acknowledgement: Within 24-48 hours.
   - Assessment & triage: Within 5 business days.
   - Patch & security advisory: Released promptly with full credit to the reporter.

## Security Architecture & Defenses

- **Password & PIN Storage**: Node.js Native PBKDF2 with 100,000 iterations, SHA-512, 16-byte random salt, and constant-time `crypto.timingSafeEqual` comparison.
- **Auth Rate Limiting & Validation**: Authentication and PIN-reset endpoints enforce strict Zod input schemas and sliding-window brute-force rate limiting.
- **Electron-Only Runtime & IPC Boundary**: Electron isolates renderer processes (`contextIsolation: true`, `nodeIntegration: false`), restricts navigation to loopback addresses, and injects a per-launch cryptographic token (`x-shop-electron-token`) verified via `timingSafeEqual` in Next.js `proxy.ts` to block external browser access.
- **Loopback Network & CORS Hardening**: `crm-backend` binds strictly to `127.0.0.1` by default and restricts CORS to loopback origins (`127.0.0.1` / `localhost`) or explicitly configured `CORS_ORIGIN`.
- **Database Hardening**: Parameterized queries across Drizzle ORM and auto-provisioning to eliminate SQL injection.

