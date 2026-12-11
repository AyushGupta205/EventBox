import { afterEach, describe, expect, it, vi } from "vitest";

describe("apiClient base URL normalization", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  it("strips trailing slashes and surrounding whitespace from VITE_API_BASE_URL", async () => {
    vi.stubEnv("VITE_API_BASE_URL", "  https://eventbox-api.onrender.com///  ");
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ id: 1, name: "User", email: "u@example.com", role: "user", createdAt: "2026-12-11T00:00:00Z" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    );
    vi.stubGlobal("fetch", fetchMock);
    vi.resetModules();

    const { apiClient } = await import("../api/client");
    await apiClient.me("jwt-token");

    expect(fetchMock).toHaveBeenCalledWith(
      "https://eventbox-api.onrender.com/api/auth/me",
      expect.objectContaining({ method: "GET" })
    );
  });
});
