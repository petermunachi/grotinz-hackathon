import { describe, it, expect, vi } from "vitest";
import request from "supertest";
import { createApp } from "../src/app";

describe("GET /health", () => {
  it("returns ok when verifier healthy", async () => {
    const fetchVerifierHealth = vi.fn().mockResolvedValue({ status: "healthy" });
    const app = createApp({ fetchVerifierHealth });
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
    expect(res.body.verifier).toEqual({ status: "healthy" });
  });

  it("returns degraded when verifier down", async () => {
    const fetchVerifierHealth = vi.fn().mockRejectedValue(new Error("ECONNREFUSED"));
    const app = createApp({ fetchVerifierHealth });
    const res = await request(app).get("/health");
    expect(res.status).toBe(503);
    expect(res.body.status).toBe("degraded");
  });
});