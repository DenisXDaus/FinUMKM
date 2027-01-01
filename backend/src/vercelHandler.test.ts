import assert from "node:assert/strict";
import test from "node:test";
import { app } from "./server.js";

test("serves same-origin requests through the exported Express app", async () => {
  const server = app.listen(0);
  const address = server.address();
  assert.ok(address && typeof address !== "string");
  const origin = `http://127.0.0.1:${address.port}`;

  try {
    const response = await fetch(`${origin}/api/auth/me`, {
      headers: {
        origin,
        "x-forwarded-host": new URL(origin).host,
      },
    });

    assert.equal(response.status, 401);
    assert.equal(response.headers.get("access-control-allow-origin"), null);
  } finally {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
});
