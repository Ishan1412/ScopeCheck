import { output } from "./engine.ts";
import type { Project, Point } from "./engine.ts";

// The project snapshot is deliberately separate from the client-facing file.
const schema = "briefready/project-1";
export const fileLimit = 2_000_000;
export function snapshot(p: Project) {
  const data = JSON.stringify({ format: schema, project: p }, null, 2);
  if (new Blob([data]).size > fileLimit)
    throw Error(
      "The project is too large to save. Export the text brief instead.",
    );
  restore(data);
  return data;
}
function requireField(ok: unknown): asserts ok {
  if (!ok) throw Error("This file is not a valid BriefReady project.");
}
const string = (v: unknown, max: number) =>
  typeof v === "string" && v.length <= max;
export function restore(text: string): Project {
  requireField(text.length <= fileLimit);
  const parsed = JSON.parse(text);
  requireField(parsed?.format === schema);
  const p: Project = parsed.project;
  requireField(
    p && string(p.title, 80) && p.title.trim() && typeof p.sample === "boolean",
  );
  requireField(
    Array.isArray(p.messages) &&
      p.messages.length &&
      p.messages.length <= 1000 &&
      p.messages.every((s, i) => string(s, i ? 1000 : 10000) && s.trim()),
  );
  requireField(Array.isArray(p.points) && p.points.length <= 500);
  const ids = new Set<string>();
  let spans = 0;
  const points = p.points.map((i: Point) => {
    requireField(
      i &&
        string(i.id, 100) &&
        /^[a-z][\w-]*$/i.test(i.id) &&
        !ids.has(i.id) &&
        !Object.hasOwn(Object.prototype, i.id) &&
        i.id !== "prototype",
    );
    ids.add(i.id);
    requireField(
      ["Confirmed", "Unclear", "Missing"].includes(i.status) &&
        ["Work", "Detail", "Exclusion"].includes(i.kind),
    );
    requireField(
      string(i.label, 1000) &&
        i.label.trim() &&
        string(i.value, 32000) &&
        string(i.question, 10000) &&
        string(i.task, 32000),
    );
    requireField(Number.isFinite(i.priority) && Array.isArray(i.evidence));
    requireField(i.status !== "Missing" || !i.evidence.length);
    requireField(
      i.status !== "Confirmed" ||
        (i.value.trim() && (i.kind !== "Work" || i.task.trim())),
    );
    requireField(i.status === "Confirmed" || i.question.trim());
    for (const key of ["checked", "link", "edited"] as const)
      requireField(i[key] === undefined || typeof i[key] === "boolean");
    const evidence = i.evidence.map(({ message, start, end }) => {
      requireField(
        [message, start, end].every(Number.isSafeInteger) &&
          message >= 0 &&
          message < p.messages.length &&
          start >= 0 &&
          end > start &&
          end <= p.messages[message].length,
      );
      requireField(++spans <= 5000);
      return { message, start, end };
    });
    const {
      id,
      label,
      value,
      question,
      task,
      priority,
      status,
      kind,
      checked,
      link,
      edited,
    } = i;
    return {
      id,
      label,
      value,
      question,
      task,
      priority,
      status,
      kind,
      checked,
      link,
      edited,
      evidence,
    };
  });
  const order = points.find((i) => i.id === "ordering");
  requireField(
    !ids.has("url") ||
      (order?.link && order.kind === "Work" && order.status === "Confirmed"),
  );
  return { title: p.title, messages: p.messages, points, sample: p.sample };
}
export function clientNote(p: Project) {
  const list = output(p, "Questions");
  return list
    ? [
        "Hi,",
        "Thanks for the details. Before I finalise the scope and estimate for " +
          p.title +
          ", could you clarify a few things?",
        list,
        "Thanks!",
      ].join("\n\n")
    : "";
}
export function saveFile(p: Project, contents: string, project = false) {
  const blob = new Blob([contents], {
    type: project ? "application/json" : "text/plain;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download =
    (p.title.replace(/[^\p{L}\p{N}_-]+/gu, "-") || "Project") +
    (project ? ".briefready.json" : "-brief.txt");
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 2000);
}
