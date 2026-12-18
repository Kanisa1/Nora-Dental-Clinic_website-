const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const { existsSync } = require("node:fs");
const http = require("node:http");
const net = require("node:net");
const path = require("node:path");
const test = require("node:test");

const root = path.resolve(__dirname, "..");
const php = process.env.PHP_BINARY || (existsSync("C:\\xampp\\php\\php.exe") ? "C:\\xampp\\php\\php.exe" : "php");

async function freePort() {
  const server = net.createServer();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const port = server.address().port;
  await new Promise((resolve) => server.close(resolve));
  return port;
}

async function waitFor(url) {
  for (let attempt = 0; attempt < 50; attempt++) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error("PHP test server did not start");
}

function payload(overrides = {}) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + 2);
  return {
    name: "Test Visitor",
    contact: "visitor@example.com",
    service: "orthodontics",
    doctor: "dr-b-barnabee",
    preferredDate: date.toISOString().slice(0, 10),
    preferredTime: "10:30",
    note: "",
    website: "",
    privacyAccepted: true,
    privacyVersion: "1",
    ...overrides,
  };
}

test("appointment endpoint validates and only acknowledges confirmed upstream receipt", async (t) => {
  const calls = [];
  let upstreamStatus = 201;
  const upstream = http.createServer((request, response) => {
    let raw = "";
    request.on("data", (chunk) => { raw += chunk; });
    request.on("end", () => {
      calls.push({ headers: request.headers, body: JSON.parse(raw) });
      response.writeHead(upstreamStatus, { "Content-Type": "application/json" });
      response.end(JSON.stringify(upstreamStatus === 201 ? { reference: "TEST-42", status: "pending" } : { error: "Unavailable" }));
    });
  });
  await new Promise((resolve) => upstream.listen(0, "127.0.0.1", resolve));
  t.after(() => new Promise((resolve) => upstream.close(resolve)));

  const port = await freePort();
  const endpoint = `http://127.0.0.1:${port}/api/appointment-request.php`;
  const processHandle = spawn(php, ["-S", `127.0.0.1:${port}`, "-t", root], {
    env: { ...process.env, NORA_APPOINTMENT_API_URL: `http://127.0.0.1:${upstream.address().port}/requests`, NORA_APPOINTMENT_API_TOKEN: "test-token", NORA_PRIVACY_APPROVED: "", NORA_PRIVACY_VERSION: "1" },
    stdio: "ignore",
  });
  t.after(() => processHandle.kill());
  await waitFor(endpoint);

  const configuration = await fetch(endpoint);
  const config = await configuration.json();
  const cookie = configuration.headers.get("set-cookie").split(";")[0];
  assert.equal(config.enabled, true);
  assert.ok(config.csrfToken);

  async function post(data, token = config.csrfToken) {
    return fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json", Cookie: cookie, "X-CSRF-Token": token }, body: JSON.stringify(data) });
  }

  assert.equal((await post(payload(), "wrong")).status, 403);
  const invalid = await post(payload({ contact: "invalid", service: "invented", privacyAccepted: false }));
  assert.equal(invalid.status, 422);
  const errors = (await invalid.json()).fields;
  assert.ok(errors.contact && errors.service && errors.privacyAccepted);
  assert.equal(calls.length, 0);

  const success = await post(payload());
  assert.equal(success.status, 200);
  assert.deepEqual(await success.json(), { status: "pending", reference: "TEST-42" });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].headers.authorization, "Bearer test-token");
  assert.equal(calls[0].body.contact_email, "visitor@example.com");
  assert.equal(calls[0].body.preferred_doctor, "dr-b-barnabee");
  assert.equal(calls[0].body.consent.notice_version, "1");
  assert.ok(calls[0].body.consent.accepted_at);

  assert.equal((await post(payload())).status, 200);
  assert.equal(calls.length, 1);

  upstreamStatus = 503;
  const outage = await post(payload({ name: "Another Visitor" }));
  assert.equal(outage.status, 503);
  assert.match((await outage.json()).error, /could not confirm receipt/i);
  assert.equal(calls.length, 2);
  assert.ok(calls[1].headers["idempotency-key"]);
  assert.notEqual(calls[1].headers["idempotency-key"], calls[0].headers["idempotency-key"]);
});
