# hear-me-out
Voice-first AI-powered thought expression and reflection

# Hear me Out
### Powered by nobias.ai — Your thoughts deserve a space.

A voice-first personal expression and reflection MVP for the hackathon theme **Everyday Access for All**.

Users can speak or type an unstructured thought, review the text, and optionally receive a structured reflection. The prototype supports a clearly labelled demo reflection without credentials and an optional server-side OpenAI integration.

## Features
- Voice input through the browser SpeechRecognition API where supported.
- Text input fallback.
- Expression-only mode (no AI interpretation).
- Structured reflection mode.
- Optional spoken playback using browser speech synthesis.
- No application database or file-based storage of user thoughts.
- Demo mode works without API keys.
- API credentials stay on the server.

## Requirements
- Node.js 18 or newer.
- A modern browser. Microphone access generally requires `localhost` or HTTPS.
- Optional OpenAI API key for live AI reflections.

## Run locally
```bash
npm start
```
Open http://localhost:3000.

The app starts in demo mode without credentials.

## Optional live AI mode
Set environment variables in your shell (do not commit secrets):
```bash
export OPENAI_API_KEY="your-key"
export OPENAI_MODEL="gpt-4.1-mini"
npm start
```
On Windows PowerShell:
```powershell
$env:OPENAI_API_KEY="your-key"
$env:OPENAI_MODEL="gpt-4.1-mini"
npm start
```

The key is used only by the server. Never put it in frontend JavaScript or commit it to GitHub.

## Important speech and privacy notes
- Browser speech recognition support varies. Some browsers send audio to a browser/vendor speech service. This prototype does not upload or persist the raw audio itself, but it cannot guarantee that the browser's speech provider retains no audio.
- If live AI mode is enabled, the transcript is sent to the configured model API for processing. Review the provider's current retention and data-processing terms before using real personal or sensitive content.
- The demo reflection is rule-based and illustrative; it is not a real clinical assessment.
- The app does not write transcripts or recordings to an application database. Text remains in the active browser page and is cleared when the page is refreshed or closed. Browser memory, extensions, device backups, and external providers are outside the app's direct control.
- This is a prototype, not a medical device, diagnostic service, therapist, or emergency service.

## Architecture
```text
Browser
  ├── SpeechRecognition (browser-dependent, optional)
  ├── Text entry / transcript review
  └── POST /api/reflect
          ├── Demo reflection (no key required)
          └── OpenAI API (optional, server-side key)
```

## Deployment
Deploy as a Node.js service on Railway or another Node host. Set the start command to `npm start`. Configure `OPENAI_API_KEY` and `OPENAI_MODEL` as server-side environment variables only if live AI reflections are required. Use HTTPS in deployment.

## Before production
This hackathon MVP does not yet implement the full 24-hour to 30-day user-configurable retention system, provider-wide deletion verification, multilingual quality evaluation, clinical escalation, authentication, institutional dashboards, or independent security certification. Do not market those capabilities as implemented.

## Hackathon
Theme: Everyday Access for All.
