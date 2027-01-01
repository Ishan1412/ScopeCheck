import { snapshot, restore, clientNote } from "../src/project.ts";
import { replyOptions, approveSelected } from "../src/engine.ts";
import test from "node:test";
import assert from "node:assert/strict";
import { requests } from "./requests.mjs";
import {
  analyse,
  scopeChanges,
  changeSummary,
  replace,
  launchChoices,
  tasks,
  questions,
  start,
  sampleText,
  output,
  propose,
  accept,
  quote,
} from "../src/engine.ts";
for (const [i, [text, expected]] of requests.entries()) {
  test("Labelled request " + (i + 1), () => {
    const project = start(text);
    assert.deepEqual(
      tasks(project.points)
        .map((x) => x.id)
        .sort(),
      [...expected].sort(),
    );
    for (const point of project.points) {
      assert.equal(point.status === "Missing", point.evidence.length === 0);
      for (const s of point.evidence)
        assert.ok(quote(project, s).trim().length);
    }
    assert.ok(questions(project.points).length <= 3);
  });
}
const get = (p, id) => p.points.find((i) => i.id === id);
test("Café decisions and a URL disappear together only after approval", () => {
  const p = start(sampleText);
  assert.deepEqual(
    questions(p.points).map((x) => x.id),
    ["ordering", "deadline", "approval"],
  );
  assert.match(output(p, "Brief"), /To be confirmed/);
  const reply = "We already take orders. Just link to our ordering page.";
  const option = propose(p, get(p, "ordering"), reply);
  assert.equal(get(p, "url"), undefined);
  const next = accept(p, option, reply);
  assert.equal(questions(next.points)[0].id, "url");
  assert.equal(tasks(next.points).length, 3);
  const url = "https://cafe.example/order";
  const linked = accept(next, propose(next, get(next, "url"), url), url);
  assert.ok(output(linked, "Brief").includes(url));
  const remove = "Leave the order button off for now.";
  const last = accept(
    linked,
    propose(linked, get(linked, "ordering"), remove),
    remove,
  );
  assert.equal(get(last, "url"), undefined);
  assert.deepEqual(tasks(last.points), tasks(p.points));
  assert.equal(get(last, "ordering").kind, "Exclusion");
  assert.deepEqual(last.messages, [sampleText, reply, url, remove]);
  assert.ok(!output(last, "Brief").includes(url));
  assert.equal(quote(last, get(last, "ordering").evidence[0]), remove);
});
test("Repeated reference, unique offsets, no assumed scope", () => {
  const p = start("Include a gallery. No gallery.");
  const g = get(p, "gallery");
  assert.equal(g.status, "Unclear");
  assert.deepEqual(
    g.evidence.map((s) => quote(p, s)),
    ["Include a gallery.", "No gallery."],
  );
  assert.equal(tasks(p.points).length, 0);
});
test("Competing launch dates, even in the same sentence", () => {
  for (const text of [
    "Launch on 3 May. Launch on 8 May.",
    "Launch on 3 May or 8 May.",
  ]) {
    const p = start(text);
    assert.equal(get(p, "deadline").status, "Unclear");
    assert.match(questions(p.points)[0].question, /3 May or 8 May/);
  }
});
test("Keep an incomplete answer open", () => {
  const p = start(sampleText);
  assert.equal(propose(p, get(p, "deadline"), "ASAP").status, "Unclear");
  assert.equal(propose(p, get(p, "ordering"), "Yes").status, "Unclear");
});
test("Vague wording stays separate from confirmed scope", () => {
  const p = start("Build a modern website quickly.");
  assert.equal(get(p, "design").status, "Unclear");
  assert.equal(get(p, "deadline").status, "Unclear");
  assert.equal(get(p, "pages").status, "Missing");
  assert.equal(get(p, "site").status, "Confirmed");
});

test("Optional wording in the middle of a project does not hide confirmed work", () => {
  const p = start(
    "We need a modern, easy-to-use website with an FAQ and maybe live chat. Please don't add payments.",
  );
  assert.deepEqual(
    tasks(p.points).map((x) => x.id),
    ["site", "faq"],
  );
  assert.equal(get(p, "payments").kind, "Exclusion");
  assert.equal(get(p, "chat").status, "Unclear");
});
test("Last optional item in a list, budget, launch and page count", () => {
  const p = start(
    "I want a website for my dental clinic, it should have 4 pages (Home, About Us, Services, Contact), contact form, Google Maps, mobile responsive and appointment booking if possible. Budget ₹15,000 and go live by 20 January.",
  );
  assert.deepEqual(
    tasks(p.points).map((i) => i.id),
    ["site", "contact", "map", "responsive"],
  );
  assert.equal(get(p, "booking").status, "Unclear");
  assert.match(get(p, "budget").value, /₹15,000/);
  assert.match(get(p, "deadline").value, /20 January/);
  assert.match(quote(p, get(p, "site").evidence[0]), /4 pages/);
});
test("An existing website does not create a new build task", () => {
  const p = start("On our existing website, just add a contact form.");
  assert.deepEqual(
    tasks(p.points).map((i) => i.id),
    ["contact"],
  );
});

test("Repeated calendar date in day-first and month-first notation", () => {
  const d = get(
    start("Launch on 5th January 2027. Go live on January 5, 2027."),
    "deadline",
  );
  assert.equal(d.status, "Confirmed");
  assert.equal(d.evidence.length, 2);
});
test("Listed pages and an explicit platform restriction stay separate", () => {
  const p = start(
    "We need 4 pages (Home, About, Services, Contact). No WordPress.",
  );
  assert.match(output(p, "Checklist"), /Home, About, Services, Contact/);
  assert.doesNotMatch(output(p, "Checklist"), /WordPress/);
  assert.match(output(p, "Project brief"), /No WordPress/);
});
test("Two different dates in a reply cannot close a decision automatically", () => {
  const p = start(sampleText);
  assert.equal(
    propose(p, get(p, "deadline"), "Either January 8 or January 15.").status,
    "Unclear",
  );
});

test("One reply can resolve two topics with separate evidence", () => {
  const p = start(sampleText);
  const message =
    "Use our link https://cafe.example/order. Launch on 3 February.";
  const options = replyOptions(p, get(p, "ordering"), message);
  assert.deepEqual(
    options.map((x) => x.id),
    ["ordering", "deadline"],
  );
  const both = approveSelected(p, options, message);
  assert.equal(both.messages.length, 2);
  assert.equal(get(both, "url").value, "https://cafe.example/order");
  assert.equal(
    quote(both, get(both, "deadline").evidence[0]),
    "Launch on 3 February.",
  );
  assert.equal(get(both, "deadline").status, "Confirmed");
  const partial = approveSelected(p, [options[1]], message);
  assert.equal(get(partial, "ordering").status, "Unclear");
  assert.equal(get(partial, "url"), undefined);
  assert.equal(approveSelected(p, [], message), p);
});
test("An ambiguous numeric date is left open", () => {
  const p = start("Launch by 04/05/2027.");
  assert.equal(get(p, "deadline").status, "Unclear");
  assert.equal(propose(p, get(p, "deadline"), "04/05/2027").status, "Unclear");
});
test("Project round trip preserves a reply and checked tasks", () => {
  const p = start(sampleText, "Café menu");
  const message = "Use https://cafe.example/order";
  const updated = accept(p, propose(p, get(p, "ordering"), message), message);
  get(updated, "site").checked = true;
  assert.deepEqual(
    JSON.parse(JSON.stringify(restore(snapshot(updated)))),
    JSON.parse(JSON.stringify(updated)),
  );
  assert.equal(
    get(restore(snapshot(updated)), "url").value,
    "https://cafe.example/order",
  );
  assert.doesNotMatch(clientNote(p), /We’ll send the photos/);
});
test("Reject malformed session files, duplicate IDs and invalid offsets", () => {
  const p = start(sampleText);
  for (const raw of ["{}", "not-json", JSON.stringify(p)])
    assert.throws(() => restore(raw));
  for (const change of [
    (x) => (x.points[0].evidence[0].end = 5000),
    (x) => (x.points[0].id = "constructor"),
    (x) => (x.points[1].id = x.points[0].id),
    (x) => (x.points[0].kind = "unknown"),
    (x) => (x.messages = []),
    (x) => (x.points[0].status = "invalid"),
  ]) {
    const file = JSON.parse(snapshot(p));
    change(file.project);
    assert.throws(() => restore(JSON.stringify(file)));
  }
});

test("New work and exclusions in a reply stay separate from the order button", () => {
  const p = start(sampleText);
  const text =
    "Link to our ordering page. Add a gallery. No blog. Launch on 12 March.";
  const options = replyOptions(p, get(p, "ordering"), text);
  assert.deepEqual(
    options.map((x) => x.id),
    ["ordering", "gallery", "blog", "deadline"],
  );
  const approved = approveSelected(p, options.slice(0, 3), text);
  assert.equal(get(approved, "ordering").kind, "Work");
  assert.equal(get(approved, "url").status, "Missing");
  assert.equal(get(approved, "blog").kind, "Exclusion");
  assert.equal(get(approved, "deadline").status, "Unclear");
  assert.equal(
    quote(approved, get(approved, "gallery").evidence[0]),
    "Add a gallery.",
  );
  assert.deepEqual(
    tasks(approved.points).map((t) => t.id),
    ["site", "menu", "ordering", "gallery"],
  );
  assert.equal(get(p, "gallery"), undefined);
});

test("A reply about another topic never overwrites ordering", () => {
  const p = start(sampleText);
  const text = "Add a gallery and a contact form.";
  const options = replyOptions(p, get(p, "ordering"), text);
  assert.deepEqual(options.map((x) => x.id).sort(), ["contact", "gallery"]);
  const next = approveSelected(p, options, text);
  assert.equal(get(next, "ordering"), get(p, "ordering"));
  assert.equal(get(next, "contact").task, "Add a contact form");
});

test("Repeated, conflicting instructions are left open with both sources", () => {
  const p = start(sampleText);
  const text = "Add a gallery. No gallery.";
  const options = replyOptions(p, get(p, "ordering"), text);
  assert.equal(options.length, 1);
  assert.equal(options[0].status, "Unclear");
  const next = approveSelected(p, options, text);
  assert.deepEqual(
    get(next, "gallery").evidence.map((s) => quote(next, s)),
    ["Add a gallery.", "No gallery."],
  );
  assert.deepEqual(tasks(next.points), tasks(p.points));
});

test("URL paths do not create requested features or launch dates", () => {
  const p = start(sampleText);
  const text =
    "Use our link https://cafe.example/blog/2027-11-01. Launch on 14 March.";
  const options = replyOptions(p, get(p, "ordering"), text);
  assert.deepEqual(
    options.map((x) => x.id),
    ["ordering", "deadline"],
  );
  assert.equal(
    get(approveSelected(p, options, text), "url").value,
    "https://cafe.example/blog/2027-11-01",
  );
});

test("Check named and ISO dates for calendar errors in requests and replies", () => {
  for (const raw of [
    "31 April 2027",
    "February 30",
    "2027-02-29",
    "29 February 1900",
    "2028-00-02",
    "2027-03-00",
    "2027-13-09",
  ]) {
    const p = start("Launch on " + raw + ".");
    const item = get(p, "deadline");
    for (const d of [item, propose(p, item, raw)]) {
      assert.equal(d.status, "Unclear", raw);
      assert.match(d.question, /valid calendar date/);
    }
    assert.deepEqual(launchChoices(p, item), []);
  }
  for (const raw of [
    "28 February 2027",
    "29 February 2000",
    "2028-02-29",
    "March 31st, 2027",
  ])
    assert.equal(
      get(start("Launch on " + raw + "."), "deadline").status,
      "Confirmed",
      raw,
    );
  assert.match(
    get(start("Launch by 29 Feb."), "deadline").question,
    /Which year/,
  );
});

test("Choose only distinct possible dates and preserve their exact offsets", () => {
  const p = start(
    "Launch on 31 April 2027 or 12 May 2027. Launch by 2027-05-12. Launch by 18 May 2027.",
  );
  const choices = launchChoices(p, get(p, "deadline"));
  assert.deepEqual(
    choices.map((x) => x.date),
    ["12 May 2027", "18 May 2027"],
  );
  for (const x of choices) assert.equal(quote(p, x.source), x.date);
});

test("A disputed date in a reply points to the reply and ignores a rejected option", () => {
  const p = start(sampleText);
  const msg =
    "Launch on 12 January. Launch on 22 January. Do not launch on 25 January.";
  const next = approveSelected(
    p,
    replyOptions(p, get(p, "deadline"), msg),
    msg,
  );
  const item = get(next, "deadline");
  assert.equal(item.status, "Unclear");
  const choices = launchChoices(next, item);
  assert.deepEqual(
    choices.map((x) => quote(next, x.source)),
    ["12 January", "22 January"],
  );
  assert.ok(choices.every((x) => x.source.message === 1));
});

test("Compare scope after reopening without counting completion or private messages", () => {
  const p = start(sampleText);
  const done = replace(p, "menu", { ...get(p, "menu"), checked: true });
  assert.deepEqual(scopeChanges(done), []);
  const msg = "Link to our ordering page. Add a gallery. No blog.";
  const options = replyOptions(done, get(done, "ordering"), msg);
  const next = approveSelected(done, options.slice(0, 2), msg);
  const saved = restore(snapshot(next));
  assert.deepEqual(scopeChanges(saved), scopeChanges(next));
  assert.deepEqual(
    scopeChanges(saved).map((x) => x.id),
    ["ordering", "url", "gallery"],
  );
  assert.doesNotMatch(changeSummary(saved), /No blog|send the photos|ASAP/i);
  assert.match(changeSummary(saved), /Before .*Unclear/);
  assert.match(changeSummary(saved), /Added · Ordering URL/);
  assert.deepEqual(
    scopeChanges(replace(p, "menu", null)).map((x) => x.change),
    ["Removed"],
  );
});

test("A task wording change is visible even if the brief wording stays the same", () => {
  const p = start(sampleText);
  const next = replace(p, "menu", {
    ...get(p, "menu"),
    task: "Show menu in two columns",
  });
  assert.match(changeSummary(next), /Show menu in two columns/);
  assert.equal(scopeChanges(next).length, 1);
});
