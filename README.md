# Nora Dental Clinic website

The public site is in `frontend/`. It uses static HTML, CSS and JavaScript plus a PHP endpoint for appointment requests.

## Appointment requests

Serve the repository root over HTTPS with PHP 8.1+ and cURL enabled, for example `https://your-domain/frontend/contact.html`. The browser calls `../api/appointment-request.php`; opening the HTML directly from disk will not submit requests.

Set these environment variables on the PHP host (never in browser code):

| Variable | Purpose |
| --- | --- |
| `NORA_APPOINTMENT_API_URL` | The clinic-owned HTTPS endpoint that accepts public appointment requests. The suggested path is `/api/v1/public/appointment-requests/`; confirm it with the clinic system owner. Loopback HTTP is allowed for local tests only. |
| `NORA_APPOINTMENT_API_TOKEN` | The clinic API credential. Keep it out of source control and browser JavaScript. |
| `NORA_APPOINTMENT_AUTH_SCHEME` | Optional; defaults to `Bearer`. Use `Token` only if the clinic API requires that scheme. |
| `NORA_PRIVACY_APPROVED` | Optional for approved notice version `1`; set to `false` to disable submissions, or explicitly to `true` after clinic management approves a future notice version and its handling/retention requirements. |
| `NORA_PRIVACY_VERSION` | Optional; defaults to `1`, which clinic management confirmed as approved. Increment it when the notice changes; future versions require explicit approval. |
| `NORA_REQUIRE_HTTPS` | HTTPS is required by default except on loopback. Set to `false` only for a local development host that is not loopback. |

The endpoint sends JSON with `name`, `service_id`, `preferred_doctor` (null for no preference), `preferred_date`, `preferred_time`, `note`, either `contact_email` or `contact_phone`, and `consent: {notice_version, accepted_at}`. The `Idempotency-Key` header is stable for a retry of identical data in the same session. The upstream must implement idempotency if it may receive a retry after a timeout. Confirm this payload and the response contract with the clinic API owner before enabling production. A 2xx response must include a reference (`reference`, `reference_id`, `request_id`, or `id`) or an explicit `status` of `pending`, `received`, `accepted`, or `created`. The website never reports success on an outage or unrecognised response. A successful request is pending, not a confirmed appointment.

The endpoint uses a session CSRF token, a session-based five-request/15-minute limit, a honeypot, server validation and TLS verification. It does not connect to a database or store form contents. The clinic system owns persistence and notification delivery. Use HTTPS and a supported PHP runtime in production; do not log request bodies or expose API credentials.

## Chatbot

The chatbot appears on all pages. It is a local, rule-based assistant for appointments, all listed departments and service examples, doctor and staff profiles and schedules, clinic contact details, mission, vision and values. It does not call an AI service, send chat messages to a server or retain chat history. It does not give medical advice or invent opening hours, prices or insurance details. The curated content and matching rules are in `frontend/chat-knowledge.js`.

## Tests

Run `node --test tests/appointment.test.cjs tests/chat-knowledge.test.cjs`. The appointment tests start PHP and a mock clinic API; no packages are required. Set `PHP_BINARY` if PHP is not on `PATH` (Windows with XAMPP is detected automatically).