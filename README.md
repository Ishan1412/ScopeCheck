# BriefReady

I’d quote a café very differently for a link to its existing ordering page and for a checkout built from scratch. “Add ordering if possible” could mean either. I built BriefReady to help me spot that kind of gap before I send an estimate.

I paste a website request into the app and get an editable brief, a checklist and up to three questions for the client. I can open any finding to read the words behind it. Only confirmed work goes on the checklist.

## Try it with the café example

1. Choose **Explore café example**. The checklist starts with the website and the menu. The client is supplying the photos and has ruled out online payments.
2. Choose **Add reply**, **Try a mixed reply**, then **Preview changes**. Leave ordering selected, tick the gallery and leave the other topics unchecked. Approve the changes. The checklist now has four tasks and there’s a question about the ordering URL.
3. Open **Compare scope**. I can copy just the changes, then use **Undo** to get back to the first review.

For a date conflict, I use the **Studio** example. Open **Conflicting launch dates** to see both dates. Once the client confirms one, select it and save. Try “Launch on 31 April” in a new request to see how an impossible date stays open.

## Run it locally

I use Node.js 24 and npm. From the project folder I run

```sh
npm ci
npm run dev
```

Open the local URL Vite prints in the terminal. There are no API keys or environment variables to set up.

- `npm test` builds the site and runs the logic and interface tests.
- `npm run evaluate` checks the tasks against 20 fictional requests.
- `npm run build` produces a standalone `dist/index.html`. I can open that file directly or put it at the root of a static site.

## How it works

I used React and TypeScript. The phrase rules in [engine.ts](src/engine.ts) keep the message number and character positions for each match. That lets me check a quote even when the same phrase appears twice.

I review each reply before applying it. A new topic can be left out, and conflicting dates stay open until I resolve them. When I compare scope, the app runs the rules on the original request again and compares the results with my current decisions. Checking a task off doesn’t change the scope.

The rules work best with short English website requests. They can miss unusual wording or mix up several instructions in one sentence. I can correct a finding or select a missed phrase in the original message.

## What gets saved

The app processes the request in my browser. I use **Save project** before closing the tab because reloading clears the session. The project file contains the full conversation, including parts I left unchecked. I keep it private and review the text from **Export brief** or **Copy changes** before sharing it.

## Credits

I used ChatGPT and Codex to help plan BriefReady, generate much of the implementation and tests, and draft the documentation. The examples are fictional. I’ve included the library and icon licences in [THIRD-PARTY.txt](docs/THIRD-PARTY.txt).
