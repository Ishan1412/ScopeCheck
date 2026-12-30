import { snapshot, restore, clientNote } from "../src/project.ts";
import { replyOptions, approveSelected } from "../src/engine.ts";
import test from "node:test";
import assert from "node:assert/strict";
import { requests } from "./requests.mjs";
import {
  analyse,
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
