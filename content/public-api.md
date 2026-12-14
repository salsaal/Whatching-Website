# Whatching API (v1)

Send WhatsApp messages and login codes, and keep your contacts in sync, from your own website, app or order system.

Base URL: `https://api.whatching.com/api/public/v1`

The API is included in the **Pro** and **Enterprise** plans.

---

## 1. Get a key

In Whatching, open **Settings → API keys → New key**. Give the key a name (for example "Website") and copy it right away. For your safety we show the full key only once.

- Only workspace **owners and admins** can make or delete keys.
- A key works with the permissions of the person who made it. If that person leaves the workspace or stops being an owner or admin, the key stops working. Make a new key then.
- Delete a key at any time. Requests that use it stop working immediately.
- Keep keys on your server. Never put one in a web page or a mobile app, where anyone could read it.

## 2. Authenticate

Send the key in the `Authorization` header with every request:

```
Authorization: Bearer wk_live_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
Content-Type: application/json
```

Check that it works:

```
GET /me
```

```json
{
  "workspace": { "id": "…", "name": "Linen House" },
  "key": { "id": "…", "name": "Website" },
  "numbers": [{ "id": "1234567890", "phone": "+91 98765 43210", "name": "Linen House", "isDefault": true, "ready": true }]
}
```

## 3. Phone numbers

Always send the full number with its country code, for example `+919876543210`. Spaces and dashes are fine.

---

## 4. Messages

### List your approved templates

```
GET /templates
```

Each template shows how many variables its header, body and buttons need.

### Send a template

WhatsApp lets a business start a conversation only with an approved template.

```
POST /messages/template
```

```json
{
  "to": "+919876543210",
  "template": "order_update",
  "language": "en_US",
  "variables": {
    "body": ["Emma", "#1042"],
    "header": { "image": "https://example.com/banner.jpg" },
    "buttons": [null, "track/1042"]
  }
}
```

- `variables.body` fills `{{1}}`, `{{2}}` and so on, in order.
- `variables.header` is a list of texts for a text header, or `{ "image" | "video" | "document": "<link>" }` for a media header.
- `variables.buttons` fills the variable part of website buttons by button position. Use `null` to skip a button.
- `from` (optional) is the id of the WhatsApp number to send from (see `GET /me`). Without it, your default number is used.
- If you already build Meta's own `components` list, you can send `components` instead of `variables`.

Answer (`202 Accepted`):

```json
{ "id": "6750…", "status": "queued", "to": "+919876543210", "contactId": "…", "conversationId": "…" }
```

The person is added to your contacts if they aren't there yet. This counts toward your plan's sending list. The message also shows in your inbox, so your team sees the whole conversation.

### Send a text reply

```
POST /messages/text
```

```json
{ "to": "+919876543210", "text": "Your order has shipped." }
```

WhatsApp allows free-form messages only within **24 hours of the customer's last message**. Outside that window you get `409`, so send a template instead.

### Check a message

```
GET /messages/{id}
```

```json
{
  "id": "6750…", "type": "template", "direction": "outbound", "status": "delivered",
  "createdAt": "…", "sentAt": "…", "deliveredAt": "…", "readAt": null, "failedAt": null, "error": null
}
```

`status` is one of `queued`, `sending`, `sent`, `delivered`, `read` or `failed`. When it's `failed`, `error.message` says why.

---

## 5. Contacts

### Add or update a contact

```
POST /contacts
```

```json
{
  "phone": "+919876543210",
  "firstName": "Emma",
  "lastName": "Shah",
  "tags": ["VIP"],
  "fields": { "city": "Pune", "order_count": 3 }
}
```

- `tags` must already exist in Whatching (Contacts → Tags). Adding a tag that starts a drip starts that drip.
- `fields` are your custom fields. Names use lowercase letters, numbers and `_`, and you can send up to 30 at a time. They can be used in broadcasts and show in exports.
- A new contact counts toward your plan's sending list.

### Get a contact

```
GET /contacts/{phone}
```

---

## 6. Login codes (one-time passwords)

Send verification codes on WhatsApp, with a **Copy code** button. Whatching can make the code and check it for you, so you never store codes.

**Once:** in Whatching, open **Settings → API keys → Set up login codes**. This makes the login-code template on your WhatsApp account. WhatsApp (Meta) fixes its wording: "*123456* is your verification code. For your security, do not share this code. This code expires in 10 minutes." Approval usually takes a few minutes.

### Send a code

```
POST /otp/send
```

```json
{ "to": "+919876543210" }
```

- We make a 6-digit code, send it, and keep only a scrambled copy of it.
- To use your own code, send `"code": "482913"` (4–15 letters or digits).
- A code works for **10 minutes**. Sending a new code cancels the old one.
- At most 5 codes per number every 15 minutes.
- Your team never sees the code in the inbox.

Answer (`202`): `{ "id": "…", "messageId": "…", "to": "+919876543210", "expiresAt": "…" }`

### Check a code

```
POST /otp/verify
```

```json
{ "to": "+919876543210", "code": "482913" }
```

The answer is always `200`:

```json
{ "verified": true }
```

```json
{ "verified": false, "reason": "wrong_code", "attemptsLeft": 4, "message": "That code is not right." }
```

The `reason` is one of:
- `wrong_code`;
- `too_many_attempts`: after 5 wrong tries the code stops working;
- `no_active_code`: the code expired, was already used, or none was sent.

WhatsApp sends login codes only to phone numbers, and Meta charges its authentication rate for each delivered code.

---

## 7. Safe retries

Add `Idempotency-Key: <your own id>` to a send (`/messages/template`, `/messages/text`, `/otp/send`). If you send the same key again within 24 hours, you get the first answer back and nothing is sent twice. Use your order id or a random id per attempt.

## 8. Limits and errors

- **120 requests a minute** per key. Above that you get `429`, with `Retry-After` in seconds.
- Errors look like `{ "status": "fail", "message": "…" }`, and the `message` says what to change.

| Code | Meaning |
|---|---|
| 400 | Something in the request is missing or wrong |
| 401 | The key is missing, wrong or deleted |
| 403 | Not on your plan, or the workspace is paused |
| 404 | Not found |
| 409 | Not allowed right now (for example outside the 24-hour window, or no login-code template yet) |
| 429 | Too many requests |
| 5xx | Our side. Retry with the same Idempotency-Key |

## 9. Webhooks (we call your server)

Add a webhook in **Settings → Webhooks**: your address (must start with `https://`) and the events you want. You get a **signing secret** once (starts with `whsec_`); keep it on your server. Up to 5 webhooks per workspace.

Each event is a `POST` with a JSON body:

```json
{
  "id": "6b1f…",
  "event": "message.received",
  "createdAt": "2026-12-13T10:15:00.000Z",
  "workspaceId": "6a74…",
  "data": { … }
}
```

| Event | When | `data` |
|---|---|---|
| `message.received` | A customer sent a message | `message` (`id`, `whatsappMessageId`, `type`, `text`, `at`), `contact`, `conversationId` |
| `message.status` | A message you sent was `sent`, `delivered`, `read` or `failed` | `message` (`id`, `whatsappMessageId`, `status`, `at`, and `error` with `code` and `reason` when failed), `contactId`, `conversationId` |
| `contact.created` | A new contact | `contact` |
| `contact.opted_out` | A contact turned off messages | `contact` |
| `contact.opted_in` | A contact turned messages back on | `contact` |
| `form.submitted` | A form was filled in | `form` (`id`, `name`), `answers` (`key`, `label`, `value`), `bookingId`, `contact`, `conversationId` |
| `booking.created` | A new booking | `booking` |
| `booking.updated` | A booking was marked done, didn't come, cancelled (`cancelledBy`: `customer` or `team`) or brought back, or its note changed | `booking` |
| `conversation.handed_to_team` | The bot handed a chat to your team | `conversationId`, `contact`, `reason` |

`contact` is `{ "id", "phone", "name", "tags" }` (`phone` is `+` and digits, or `null` for a WhatsApp username without a number). `booking` has `id`, `formId`, `status`, `startAt`, `endAt`, `when`, `summary`, `serviceName`, `partySize`, `name`, `phoneNumber`, `note`, `answers`, `contactId`, `conversationId`, `cancelledBy`, `createdAt`.

The **Send test** button sends a `ping` event.

### Check the signature

Every request has these headers:

- `Whatching-Signature: t=<unix seconds>,v1=<hex>`
- `Whatching-Event: <event>`
- `Whatching-Delivery: <id>` (the same as `id` in the body)

`v1` is HMAC-SHA256 of `<t>.<raw body>` with your signing secret. Compare it with a constant-time check, and reject a `t` older than 5 minutes.

```js
const crypto = require('crypto');
function isFromWhatching(rawBody, header, secret) {
  const { t, v1 } = Object.fromEntries(header.split(',').map((part) => part.split('=')));
  if (Math.abs(Date.now() / 1000 - Number(t)) > 300) return false;
  const expected = crypto.createHmac('sha256', secret).update(`${t}.${rawBody}`).digest('hex');
  return v1.length === expected.length && crypto.timingSafeEqual(Buffer.from(v1), Buffer.from(expected));
}
```

Use the raw body exactly as received, before any JSON parsing.

### Answering and retries

- Answer with any `2xx` within **10 seconds**. Do the slow work after answering.
- Anything else (or no answer) is retried up to 8 times over about 4 hours (1, 2, 4 … 64 minutes apart).
- The same event can arrive twice, and events can arrive out of order. Use `id` to skip ones you already handled, and `createdAt` / `message.at` to order them.
- If 50 events in a row can't be delivered, we turn the webhook off and tell the workspace owner. Fix your server and turn it back on in Settings.
- **Settings → Webhooks** shows the last 50 deliveries with your server's answer. Deliveries are kept for 30 days.
- Rotating the secret replaces it immediately.

## Coming next

- **More API:** read conversations and send replies from your own tools; Bookings and Forms reading.
