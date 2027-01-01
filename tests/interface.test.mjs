import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { JSDOM, VirtualConsole } from "jsdom";
const wait = () => new Promise((done) => setTimeout(done, 15));
// Exercise the built HTML, without network or a real clipboard. jsdom has no native dialog rendering.
async function boot(t, openDemo = true) {
  let copied = "",
    downloaded = "";
  const errors = [];
  const log = new VirtualConsole().on("jsdomError", (e) =>
    errors.push(e.message),
  );
  const dom = new JSDOM(readFileSync("dist/index.html", "utf8"), {
    runScripts: "dangerously",
    virtualConsole: log,
    beforeParse(w) {
      w.HTMLDialogElement.prototype.showModal = function () {
        this.open = true;
      };
      w.HTMLDialogElement.prototype.close = function () {
        this.open = false;
      };
      w.navigator.clipboard = {
        writeText: async (text) => {
          copied = text;
        },
      };
      w.URL.createObjectURL = () => "blob:sample";
      w.HTMLAnchorElement.prototype.click = function () {
        downloaded = this.download;
      };
      w.URL.revokeObjectURL = () => {};
    },
  });
  const w = dom.window,
    d = w.document;
  t.after(() => {
    w.close();
    assert.deepEqual(errors, []);
  });
  await wait();
  const all = (sel) => [...d.querySelectorAll(sel)];
  const click = async (label, scope = d.querySelector("dialog") || d) => {
    const btn =
      typeof label === "string"
        ? [...scope.querySelectorAll("button")].find(
            (b) =>
              b.textContent.trim() === label ||
              b.getAttribute("aria-label") === label,
          )
        : label;
    assert.ok(
      btn,
      "Missing " + label + " in " + (scope.textContent || "").slice(0, 200),
    );
    assert.ok(!btn.disabled, label + " disabled");
    btn.click();
    await wait();
  };
  const fill = async (sel, text) => {
    const el = d.querySelector(sel);
    assert.ok(el, sel);
    Object.getOwnPropertyDescriptor(
      Object.getPrototypeOf(el),
      "value",
    ).set.call(el, text);
    el.dispatchEvent(
      new w.Event(el.tagName === "SELECT" ? "change" : "input", {
        bubbles: true,
      }),
    );
    await wait();
  };
  if (openDemo) await click("Explore café example");
  return {
    d,
    all,
    click,
    fill,
    copied: () => copied,
    downloaded: () => downloaded,
  };
}
test("Built app · preview, reject, approve and reverse an ordering reply", async (t) => {
  const { d, all, click, fill } = await boot(t);
  assert.equal(all(".finding").length, 7);
  await click("Unclear2");
  assert.equal(all(".finding").length, 2);
  await click("All7");
  await click("Add reply");
  await click("Use link example");
  await click("Preview changes");
  assert.match(d.querySelector(".diff").textContent, /Add task/);
  assert.match(d.querySelector(".diff").textContent, /URL/);
  await click("Reject");
  assert.equal(all(".history blockquote").length, 0);
  await click("Add reply");
  await click("Use link example");
  await click("Preview changes");
  await click("Approve changes");
  assert.equal(all(".history blockquote").length, 1);
  await click("Checklist3");
  assert.equal(all(".task").length, 3);
  await click("Questions3");
  assert.match(all(".question")[0].textContent, /URL/);
  await click("Add reply");
  await fill("dialog select", "ordering");
  await click("Use removal example");
  await click("Preview changes");
  assert.match(d.querySelector(".diff").textContent, /Remove task/);
  await click("Approve changes");
  await click("Checklist2");
  assert.equal(all(".task").length, 2);
  assert.equal(all(".history blockquote").length, 2);
  await click("Questions2");
  assert.doesNotMatch(d.querySelector(".output").textContent, /URL/);
});
test("Built app · edit and copy each output, check a task, export a text file", async (t) => {
  const { d, all, click, fill, copied, downloaded } = await boot(t);
  await click("Project brief");
  await click("Menu with prices");
  await fill("dialog label:nth-of-type(2) input", "Menu and current prices");
  await click("Save changes");
  await click("Copy brief");
  assert.match(copied(), /Menu and current prices/);
  assert.match(copied(), /To be confirmed/);
  await click("Checklist2");
  await click("Edit Menu");
  await fill(
    "dialog label:nth-of-type(3) input",
    "Show the full menu and prices",
  );
  await click("Save changes");
  await click(all(".task input")[1]);
  await click("Copy checklist");
  assert.match(copied(), /\[x\] Show the full menu and prices/);
  assert.doesNotMatch(copied(), /payment/i);
  await click("Questions3");
  await click("Edit", all(".question")[0]);
  await fill("dialog textarea", "Which ordering service do you use?");
  await click("Save changes");
  await click("Copy questions");
  assert.match(copied(), /Which ordering service/);
  assert.equal(copied().split("\n").length, 3);
  await click("Export brief");
  await click("Download .txt");
  assert.match(downloaded(), /\.txt$/);
});
test("Built app · plain text input, new project replaces the example, fallback copy", async (t) => {
  const { d, all, click, fill } = await boot(t);
  await click("New brief");
  await fill(
    "dialog textarea",
    '<img src=x onerror="bad()"> We need a modern website. No online payments.',
  );
  await click("Review request");
  assert.equal(all("img").length, 0);
  assert.ok(d.querySelector(".message").textContent.includes("<img"));
  assert.doesNotMatch(d.getElementById("root").textContent, /Café website/);
  delete d.defaultView.navigator.clipboard;
  await click("Project brief");
  await click("Copy brief");
  assert.ok(
    d.querySelector("dialog textarea").value.includes("To be confirmed"),
  );
});
test("Built app · manual selection, correction, and evidence from the second occurrence", async (t) => {
  const { d, all, click, fill } = await boot(t);
  await click("New brief");
  await fill("dialog textarea", "A lookbook. We need a lookbook.");
  await click("Review request");
  const text = d.querySelector(".message").firstChild;
  const start = text.textContent.lastIndexOf("lookbook");
  const range = d.createRange();
  range.setStart(text, start);
  range.setEnd(text, start + 8);
  const w = d.defaultView;
  w.getSelection().addRange(range);
  text.parentElement.dispatchEvent(
    new w.MouseEvent("mouseup", { bubbles: true }),
  );
  await wait();
  await click("Add selected text");
  await fill("dialog select", "Confirmed");
  await click("Add detail");
  assert.equal(all("mark").length, 1);
  assert.equal(all("mark")[0].textContent, "lookbook");
  assert.equal(
    all("mark")[0].previousSibling.textContent,
    "A lookbook. We need a ",
  );
});
test("Start from an empty request and preview personal input", async (t) => {
  const { d, all, click, fill } = await boot(t, false);
  assert.equal(d.querySelector(".startBtn").disabled, true);
  await click("Studio");
  assert.match(d.querySelector(".paper").textContent, /Studio portfolio/);
  await fill("#start-title", "Cedar");
  await fill(
    "#start-request",
    "Build a two-page website with a contact form. No payments.",
  );
  assert.match(d.querySelector(".previewTop").textContent, /Live review/);
  await click("Review request");
  assert.equal(d.querySelector("h1").textContent, "Cedar");
  await click("Checklist2");
  assert.equal(all(".task").length, 2);
  await click("Home and saved projects");
  await click("Resume brief");
  assert.equal(d.querySelector("h1").textContent, "Cedar");
});
test("Approve selected answers together, then undo and redo", async (t) => {
  const { d, all, click, fill } = await boot(t);
  await click("Add reply");
  await fill(
    "dialog textarea",
    "Use our link https://cafe.example/order. Launch on 3 February.",
  );
  await click("Preview changes");
  const optional = d.querySelector(".extraTopic input[type=checkbox]");
  assert.equal(optional.checked, false);
  await click(optional);
  await click("Approve changes");
  assert.equal(all(".history blockquote").length, 1);
  await click("Questions1");
  assert.match(d.querySelector(".question").textContent, /approv/i);
  await click("Undo");
  assert.equal(all(".history blockquote").length, 0);
  assert.equal(all(".question").length, 3);
  await click("Redo");
  assert.equal(all(".history blockquote").length, 1);
  assert.equal(all(".question").length, 1);
});
test("Show evidence and return keyboard focus to the selected row", async (t) => {
  const { d, all, click } = await boot(t);
  const item = all(".finding")[1];
  item.focus();
  await click(item);
  await click("Show in context");
  assert.match(d.activeElement.textContent, /menu and prices/);
  await click("Back to item");
  assert.equal(d.activeElement, item);
});
test("Edit the follow-up message and keep private files separate from exports", async (t) => {
  const { d, click, fill, copied, downloaded } = await boot(t);
  await click("Questions3");
  await click("Draft client message");
  await fill("dialog textarea", "Hi, can we confirm a date?");
  await click("Copy message");
  assert.equal(copied(), "Hi, can we confirm a date?");
  await click("Save project");
  await click("Save project file");
  assert.match(downloaded(), /\.briefready\.json$/);
  await click("Export brief");
  assert.doesNotMatch(
    d.querySelector("dialog pre").textContent,
    /Can we launch ASAP/,
  );
  await click("Download .txt");
  assert.match(downloaded(), /-brief\.txt$/);
});

test("Mixed reply preview lets me include the gallery and leave the blog and date alone", async (t) => {
  const { d, all, click } = await boot(t);
  await click("Add reply");
  await click("Try a mixed reply");
  await click("Preview changes");
  const extra = all(".extraTopic input[type=checkbox]");
  assert.equal(extra.length, 3);
  assert.equal(all(".topicTag").length, 2);
  assert.ok(extra.every((x) => !x.checked));
  await click(extra[0]);
  assert.match(d.querySelector(".diff").textContent, /gallery/i);
  await click("Approve changes");
  assert.equal(all(".history blockquote").length, 1);
  await click("Project brief");
  const result = d.querySelector(".output").textContent;
  assert.match(result, /gallery/i);
  assert.match(result, /Ordering URL/);
  assert.doesNotMatch(result, /blog|12 March/i);
  await click("Checklist4");
  assert.equal(all(".task").length, 4);
});

test("A different topic needs explicit approval and keeps the original question", async (t) => {
  const { d, click, fill } = await boot(t);
  await click("Add reply");
  await fill("dialog textarea", "Add a gallery.");
  await click("Preview changes");
  assert.equal(d.querySelector("dialog .primary").disabled, true);
  await click(d.querySelector("dialog input[type=checkbox]"));
  await click("Approve changes");
  await click("Questions3");
  assert.match(d.querySelector(".question").textContent, /existing service/);
});

test("Pick a launch date with its own evidence, undo the choice and keep it open", async (t) => {
  const { d, click, all, fill } = await boot(t, false);
  await fill(
    "#start-request",
    "Build a website. Launch on 12 January or 22 January.",
  );
  await click("Review request");
  const conflict = () =>
    all(".finding").find((x) =>
      x.textContent.includes("Conflicting launch dates"),
    );
  await click(conflict());
  await click("22 January");
  await click("Keep open");
  assert.equal(d.querySelector("dialog select").value, "Unclear");
  await click("22 January");
  await click("Save changes");
  const agreed = all(".finding").find((x) =>
    x.textContent.includes("Launch — 22 January"),
  );
  assert.equal(agreed.querySelector(".quote").textContent, "“22 January”");
  await click(agreed);
  await click("Show in context");
  assert.equal(d.activeElement.textContent, "22 January");
  await click("Back to item");
  await click("Undo");
  assert.ok(conflict());
});

test("An impossible launch date stays in the question list after preview and approval", async (t) => {
  const { d, all, click, fill } = await boot(t);
  await click("Add reply");
  await fill("dialog select", "deadline");
  await fill("dialog textarea", "31 April 2027");
  await click("Preview changes");
  assert.equal(d.querySelector("dialog select").value, "Unclear");
  await click("Approve changes");
  await click("Questions3");
  assert.ok(
    all(".question").some((q) => q.textContent.includes("valid calendar date")),
  );
});

test("Copy only the changes since intake, including the URL dependency", async (t) => {
  const { d, all, click, copied } = await boot(t);
  await click("Compare scope");
  assert.match(d.querySelector("dialog").textContent, /scope matches/);
  await click("Done");
  await click("Add reply");
  await click("Use link example");
  await click("Preview changes");
  await click("Approve changes");
  await click("Compare scope");
  assert.equal(all(".changes li").length, 2);
  await click("Copy changes");
  assert.match(copied(), /Updated · Online ordering/);
  assert.match(copied(), /Added · Ordering URL/);
  assert.doesNotMatch(copied(), /send the photos|already take orders/);
  await click("Done");
  await click("Undo");
  await click("Compare scope");
  assert.equal(all(".changes li").length, 0);
});
