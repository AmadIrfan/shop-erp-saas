import { describe, it, expect } from "vitest";
import { parseDbConfig } from "../database/index";

describe("parseDbConfig", () => {
  it("parses a standard PostgreSQL connection URL", () => {
    const cfg = parseDbConfig("postgresql://postgres:secret@127.0.0.1:5432/shops_db");
    expect(cfg).toEqual({
      user: "postgres",
      password: "secret",
      host: "127.0.0.1",
      port: 5432,
      database: "shops_db",
    });
  });

  it("decodes URL-encoded username and password", () => {
    const cfg = parseDbConfig("postgresql://admin%40shop:p%40ss%231@localhost:5433/pos");
    expect(cfg.user).toBe("admin@shop");
    expect(cfg.password).toBe("p@ss#1");
    expect(cfg.port).toBe(5433);
    expect(cfg.database).toBe("pos");
  });

  it("throws when URL is empty", () => {
    expect(() => parseDbConfig("")).toThrow(/missing or empty/i);
  });

  it("throws when database name is missing", () => {
    expect(() => parseDbConfig("postgresql://postgres:secret@127.0.0.1:5432/")).toThrow(/missing database name/i);
  });
});
