# BriefReady

If a café owner asks for “online ordering if possible”, do they want a button that opens an existing service or a whole ordering system? I'd want to know that before giving them a price.

I wanted a quick way to spot questions like this while reading a client's first message. BriefReady turns the message into an editable brief, a checklist and up to three follow-up questions. You can click a detail to see the words it came from.

## Try it

Choose **Explore café example** or paste a website request of your own.

In the café example, open **Questions** and add a reply about ordering. Try “Just link to our ordering page.” The preview adds a button to the checklist and asks for the URL. Approve it, then change the answer to “Leave the button off for now.” Both the task and the question disappear. The rest of the brief stays the same.

## Run locally

Use Node.js 24 with npm.

```sh
npm ci
npm run dev
```

- `npm test` builds the app and runs the tests.
- `npm run evaluate` compares the checklist against 20 sample requests.
- `npm run build` creates a standalone copy at `dist/index.html`.

## How it works

The interface uses React and TypeScript. The parser in `src/engine.ts` uses phrase matching and keeps the position of each match. “No online payments” is a confirmed exclusion, so it never becomes a task.

The rules work best with short website requests in English. They can miss unusual wording. Select any missed phrase in the original message to add it yourself.

Everything runs in the browser. **Save project** keeps the original messages in a local file you can reopen. **Export brief** gives you a copy to review before sharing. Reloading clears the session.

## Credits

I used ChatGPT and Codex to plan the app, generate much of the code and tests, and draft the documentation. The examples are fictional. Library and icon licences are in [THIRD-PARTY.txt](docs/THIRD-PARTY.txt).
