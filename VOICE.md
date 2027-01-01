# Ashcombe Heating & Gas AI phone receptionist (Vapi) — Ellie

"Ellie" answers the phone, books free survey or engineer visits, texts a confirmation mid-call, and can transfer to a human. She uses the same storage as the website (Supabase, or the in-memory demo store when `DEMO_MODE=1` or Supabase isn't configured). She does not quote prices.

| File | What it does |
| --- | --- |
| `app/api/vapi/route.ts` | Webhook for tools: `check_availability`, `create_booking`, `send_sms`. `get_price` still answers, but only to say visits are free. |
| `vapi/assistant.json` | Assistant config: ElevenLabs British voice, prompt, tools + `transferCall` / `endCall` |
| `vapi/tools.json` | Hosted tool schemas, including the new `create_booking` fields |
| `scripts/setup-vapi.mjs` | Creates/updates the assistant on Vapi and prints its id |

## Booking behaviour

1. **SMS confirmation after booking** — `create_booking` texts the caller itself, to the number they are ringing from (`message.call.customer.number`), with a short summary (job, day, slot, free visit, reference). `send_sms` is only for a resend or a different number the caller asks for. Needs `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN` and `TWILIO_FROM_NUMBER`. Without them the text is only logged and Ellie says the team will confirm. `DEMO_MODE` does not stop live texts; `SMS_DRY_RUN=1` does.
2. **Owner summary** — after a booking, and after a call that does not book, the server texts `OWNER_SMS_NUMBER` (same Twilio path). If the owner number or Twilio is missing, the text is logged and shown on `/admin`.
3. **Legacy tool schema** — `create_booking` still accepts `category` and `loadSize` so the currently deployed Vapi tool does not break. Those fields are mapped to a heating visit. Prefer `jobType` and `notes`.
4. **Better voice** — ElevenLabs (`11labs`) Flash v2.5, default voice **Lily** (`pFZP5JQG7iQjIQuC4Bku`, British female). Override with `ELEVENLABS_VOICE_ID`. STT stays Deepgram `en-GB`.

## Env vars

Add these to `.env.local` (and your Vercel / tunnel host):

```
DEMO_MODE=1
VAPI_SECRET=some-long-random-string

TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_FROM_NUMBER=

HUMAN_TRANSFER_NUMBER=+447xxxxxxxxx
ELEVENLABS_VOICE_ID=pFZP5JQG7iQjIQuC4Bku
```

## Setup (live phone / Talk to Assistant)

1. Deploy or tunnel so Vapi can reach the webhook.
2. Set `VAPI_SECRET` in `.env.local` and on the host.
3. Copy the private Vapi API key.
4. Run `scripts/setup-vapi.mjs` with `VAPI_API_KEY` and `SERVER_URL`. Then apply `vapi/tools.json` to the live hosted tools if they still use the old waste fields.
5. Point the inbound number at the Ashcombe Heating Receptionist.

## Demo call script

> **Ellie:** Hi, thanks for calling Ashcombe Heating and Gas, this is Ellie, the AI assistant. How can I help with your heating?
> **You:** The boiler's not firing and we've got no hot water.
> **Ellie:** Sorry to hear that. I can book a free engineer visit. What day suits you?
> **You:** Friday?
> **Ellie:** Friday I've got 10am, 12pm and 4pm free. Which works?
> **You:** 10am. Sam, 07700 900123, 12 High Street, SW1A 1AA.
> **Ellie:** … Shall I book that in?
> **You:** Yes.

If the caller smells gas, Ellie tells them to call the National Gas Emergency Service on 0800 111 999.

## On the website

There is no Talk to Ellie button. Ellie answers the phone number in `NEXT_PUBLIC_PHONE_NUMBER`. The photo button in the corner is the website chat.

Do **not** expose `VAPI_API_KEY` (private) to the browser.
