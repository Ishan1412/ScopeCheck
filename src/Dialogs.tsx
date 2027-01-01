import React, { useRef, useState, useEffect } from "react";
import {
  X,
  Plus,
  Minus,
  Trash2,
  MessageCircle,
  LockKeyhole,
  ClipboardList,
  Coffee,
  Store,
  Camera,
} from "lucide-react";
import {
  approveSelected,
  launchChoices,
  examples,
  start,
  quote,
  tasks,
  questions,
  replyOptions,
} from "./engine.ts";
import type { Point, Project, Kind, Status } from "./engine.ts";
import { Badge } from "./visuals";
export function Dialog({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      aria-labelledby="dialogTitle"
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="dialog-inner">
        <div className="flex items-center justify-between gap-4">
          <h2 id="dialogTitle">{title}</h2>
          <button className="icon" aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
type BaseProps = {
  project: Project;
  close: () => void;
  save: (p: Project) => void;
};
export function NewBrief({
  project,
  close,
  save,
  editing,
}: { editing: boolean } & BaseProps) {
  const [text, set] = useState(editing ? project.messages[0] : "");
  const [title, name] = useState(editing ? project.title : "");
  const [sample, setSample] = useState(false);
  return (
    <Dialog close={close} title={editing ? "Edit client request" : "New brief"}>
      <p>
        Paste one website request in English. You can review every suggestion
        before sharing it.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (text.trim()) save(start(text.trim(), title, sample));
        }}
      >
        <label>
          Project name <small>Optional</small>
          <input
            value={title}
            placeholder="Website project"
            maxLength={80}
            onChange={(e) => name(e.target.value)}
          />
        </label>
        <label>
          Client request
          <textarea
            required
            rows={6}
            value={text}
            maxLength={10000}
            placeholder="Paste a client email, chat message or project description…"
            onChange={(e) => {
              set(e.target.value);
              setSample(false);
            }}
          />
        </label>
        <div className="flex justify-between gap-2 text-sm muted">
          <span>Try an example</span>
          <span>{text.length.toLocaleString()} / 10,000</span>
        </div>
        <div className="flex flex-wrap gap-2 mt-2">
          {examples.map((ex, i) => {
            const Icon = [Coffee, Camera, Store][i];
            return (
              <button
                type="button"
                key={ex.name}
                className="exampleBtn"
                onClick={() => {
                  set(ex.text);
                  name(ex.name);
                  setSample(true);
                }}
              >
                <Icon size={16} />
                {ex.name}
              </button>
            );
          })}
        </div>
        <p className="note">
          <LockKeyhole size={16} />
          {project.sample &&
          !editing &&
          project.messages.length === 1 &&
          !project.points.some((i) => i.edited || i.checked)
            ? "Your request stays in this tab. Reloading clears it."
            : "Running the review again replaces the current brief, edits and replies. Export first to keep a copy."}
        </p>
        <footer>
          <button type="button" className="secondary" onClick={close}>
            Cancel
          </button>
          <button disabled={!text.trim()} className="primary">
            <ClipboardList />
            Review request
          </button>
        </footer>
      </form>
    </Dialog>
  );
}
export function Evidence({
  project,
  item,
  visit,
}: {
  project: Project;
  item: Point;
  visit: (point: Point, index: number) => void;
}) {
  return (
    <div className="evidence">
      {item.evidence.length ? (
        item.evidence.map((s, i) => (
          <blockquote key={i}>
            <small>
              {s.message ? "Client reply " + s.message : "Client request"}
            </small>
            “{quote(project, s)}”{" "}
            <button
              type="button"
              className="textBtn locate"
              onClick={() => visit(item, i)}
            >
              Show in context
            </button>
          </blockquote>
        ))
      ) : (
        <blockquote>No supporting phrase in the request.</blockquote>
      )}
    </div>
  );
}
type EditProps = {
  item: Point;
  project: Project;
  close: () => void;
  onSave: (item: Point | null) => void;
  visit: (point: Point, index: number) => void;
  reply: (item: Point) => void;
};
function Fields({
  item,
  set,
  preview = false,
}: {
  item: Point;
  set: (x: Point) => void;
  preview?: boolean;
}) {
  const patch = (changes: Partial<Point>) => {
    const next = { ...item, ...changes };
    if (
      changes.status === "Confirmed" &&
      item.status === "Missing" &&
      !item.evidence.length &&
      item.value === item.label
    )
      next.value = "";
    if (changes.kind === "Work" && !next.task) next.task = next.value;
    set(next);
  };
  return (
    <>
      {!preview && (
        <label>
          Topic
          <input
            required
            maxLength={120}
            value={item.label}
            onChange={(e) => patch({ label: e.target.value })}
          />
        </label>
      )}
      <div className="grid grid-cols-2 gap-3">
        <label>
          Review status
          <select
            value={item.status}
            onChange={(e) => patch({ status: e.target.value as Status })}
          >
            <option>Confirmed</option>
            <option>Unclear</option>
            {!item.evidence.length && <option>Missing</option>}
          </select>
        </label>
        <label>
          Include as
          <select
            value={item.kind}
            onChange={(e) => patch({ kind: e.target.value as Kind })}
          >
            <option value="Work">Deliverable</option>
            <option value="Detail">Detail</option>
            <option value="Exclusion">Exclusion</option>
          </select>
        </label>
      </div>
      {item.status === "Confirmed" ? (
        <>
          <label>
            Brief wording
            <input
              required
              value={item.value}
              maxLength={1500}
              onChange={(e) => patch({ value: e.target.value })}
            />
          </label>
          {item.kind === "Work" && (
            <label>
              Checklist task
              <input
                required
                value={item.task}
                maxLength={1500}
                onChange={(e) => patch({ task: e.target.value })}
              />
            </label>
          )}
          {item.id === "ordering" && item.kind === "Work" && (
            <label className="inlineCheck">
              <input
                type="checkbox"
                checked={!!item.link}
                onChange={(e) => patch({ link: e.target.checked })}
              />
              Uses an external ordering link
            </label>
          )}
        </>
      ) : (
        <label>
          Question for the client
          <textarea
            required
            rows={2}
            value={item.question}
            maxLength={500}
            onChange={(e) => patch({ question: e.target.value })}
          />
        </label>
      )}
    </>
  );
}
function valid(i: Point) {
  return !!(
    i.label.trim() &&
    (i.status === "Confirmed"
      ? i.value.trim() && (i.kind !== "Work" || i.task.trim())
      : i.question.trim())
  );
}
export function EditPoint({
  item,
  close,
  project,
  onSave,
  reply,
  visit,
}: EditProps) {
  const [draft, set] = useState(item);
  const [confirm, ask] = useState(false);
  const dates = launchChoices(project, item);
  const isNew = !project.points.some((x) => x.id === item.id);
  return (
    <Dialog title={isNew ? "Add a detail" : "Review detail"} close={close}>
      <Evidence item={item} project={project} visit={visit} />
      {confirm ? (
        <>
          <p>
            Remove this point from the review and all three outputs? The source
            message will stay intact.
          </p>
          <footer>
            <button onClick={() => ask(false)}>Cancel</button>
            <button className="secondary danger" onClick={() => onSave(null)}>
              Remove detail
            </button>
          </footer>
        </>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (valid(draft))
              onSave({
                ...draft,
                edited: true,
                checked:
                  draft.task === item.task && draft.status === "Confirmed"
                    ? item.checked
                    : false,
              });
          }}
        >
          {!isNew && (
            <button
              className="textBtn mt-4"
              type="button"
              onClick={() => reply(item)}
            >
              <MessageCircle />
              Record client reply
            </button>
          )}
          {!!dates.length && (
            <section className="dateChoices">
              <strong>Has the client confirmed a date?</strong>
              <p>
                Choose the agreed date or leave the question open. Save changes
                to update the brief.
              </p>
              <div className="flex flex-wrap gap-2">
                {dates.map(({ date, source }) => (
                  <button
                    key={date}
                    type="button"
                    className="exampleBtn"
                    aria-pressed={
                      draft.status === "Confirmed" &&
                      draft.evidence[0]?.start === source.start &&
                      draft.evidence[0]?.message === source.message
                    }
                    onClick={() =>
                      set({
                        ...draft,
                        label: "Launch date",
                        kind: "Detail",
                        status: "Confirmed",
                        value: "Launch — " + date,
                        evidence: [source],
                      })
                    }
                  >
                    {date}
                  </button>
                ))}
                <button
                  type="button"
                  className="textBtn"
                  onClick={() => set(item)}
                >
                  Keep open
                </button>
              </div>
            </section>
          )}
          <Fields item={draft} set={set} />
          {draft.status === "Confirmed" && !item.evidence.length && (
            <p className="note">
              Only confirm an agreed detail. For an exact quote, record a client
              reply or select words in the original request.
            </p>
          )}
          {item.id === "ordering" &&
            item.link &&
            (!draft.link ||
              draft.kind !== "Work" ||
              draft.status !== "Confirmed") && (
              <p className="note">
                This also removes the ordering URL from the brief and questions.
              </p>
            )}
          <footer>
            {!isNew && (
              <button
                type="button"
                className="icon danger mr-auto"
                aria-label="Remove detail"
                title="Remove detail"
                onClick={() => ask(true)}
              >
                <Trash2 />
              </button>
            )}
            <button className="secondary" type="button" onClick={close}>
              Cancel
            </button>
            <button className="primary" disabled={!valid(draft)}>
              {isNew ? "Add detail" : "Save changes"}
            </button>
          </footer>
        </form>
      )}
    </Dialog>
  );
}
export function Reply({
  item,
  close,
  project,
  save,
}: BaseProps & { item: Point }) {
  const [id, choose] = useState(item.id);
  const [text, setText] = useState("");
  const [draft, set] = useState<Point | null>(null);
  const selected = project.points.find((x) => x.id === id)!;
  const [extras, setExtras] = useState<{ point: Point; active: boolean }[]>([]);
  const [includeMain, main] = useState(true);
  const accepted = [
    ...(draft && includeMain ? [draft] : []),
    ...extras.filter((e) => e.active).map((e) => e.point),
  ];
  const candidate = draft && approveSelected(project, accepted, text);
  const ready = !!accepted.length && accepted.every(valid);
  const diffs = (get: (p: Project) => string[], name: string) => {
    if (!candidate) return null;
    const before = get(project),
      after = get(candidate);
    return [
      ...before
        .filter((x) => !after.includes(x))
        .map((v) => (
          <div key={"-" + v} className="removed">
            <Minus />
            Remove {name} · {v}
          </div>
        )),
      ...after
        .filter((x) => !before.includes(x))
        .map((v) => (
          <div key={"+" + v} className="added">
            <Plus />
            Add {name} · {v}
          </div>
        )),
    ];
  };
  return (
    <Dialog
      title={draft ? "Preview changes" : "Add client reply"}
      close={close}
    >
      {!draft ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (text.trim()) {
              const [first, ...others] = replyOptions(project, selected, text);
              set(first);
              main(first.id === selected.id);
              setExtras(others.map((point) => ({ point, active: false })));
            }
          }}
        >
          <p>
            Choose the main topic. Put new requests and exclusions in separate
            sentences so you can review them individually.
          </p>
          <label>
            Related detail
            <select
              value={id}
              onChange={(e) => {
                choose(e.target.value);
                setText("");
              }}
            >
              {project.points.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.label} · {i.status}
                </option>
              ))}
            </select>
          </label>
          <div className="reply-context">
            {selected.status === "Confirmed"
              ? selected.value
              : selected.question}
          </div>
          <label>
            Client’s reply
            <textarea
              required
              maxLength={1000}
              rows={4}
              value={text}
              placeholder="Paste the client’s exact words…"
              onChange={(e) => setText(e.target.value)}
            />
          </label>
          {project.sample && id === "ordering" && (
            <div className="flex flex-wrap gap-2 mt-2">
              <button
                type="button"
                className="exampleBtn"
                onClick={() =>
                  setText(
                    "We already take orders. Just link to our ordering page.",
                  )
                }
              >
                Use link example
              </button>
              <button
                type="button"
                className="exampleBtn"
                onClick={() =>
                  setText(
                    "Link to our ordering page. Add a gallery. No blog. Launch on 12 March.",
                  )
                }
              >
                Try a mixed reply
              </button>
              <button
                type="button"
                className="exampleBtn"
                onClick={() => setText("Leave the order button off for now.")}
              >
                Use removal example
              </button>
            </div>
          )}
          <footer>
            <button type="button" className="secondary" onClick={close}>
              Cancel
            </button>
            <button className="primary" disabled={!text.trim()}>
              Preview changes
            </button>
          </footer>
        </form>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (candidate && ready) save(candidate);
          }}
        >
          <div className="reply-context">“{text.trim()}”</div>
          <p>
            Check the interpretation below. You can change the wording or leave
            the decision open.
          </p>
          {draft.id !== selected.id && (
            <p className="note">
              This reply mentions other topics. Select the changes you want.{" "}
              {selected.label} will stay as it is.
            </p>
          )}
          {(!!extras.length || draft.id !== selected.id) && (
            <label className="inlineCheck">
              <input
                type="checkbox"
                checked={includeMain}
                onChange={(e) => main(e.target.checked)}
              />
              Apply {draft.label}
              {!project.points.some((x) => x.id === draft.id) && (
                <span className="topicTag">New topic</span>
              )}
            </label>
          )}
          {!!extras.length && (
            <p className="partQuote">
              {draft.evidence
                .map((s) => text.trim().slice(s.start, s.end))
                .join(" ")}
            </p>
          )}
          {includeMain && <Fields item={draft} set={set} preview />}
          {extras.map(({ point, active }, index) => {
            function change(value: Point, selected: boolean) {
              setExtras(
                extras.map((x, i) =>
                  i === index ? { point: value, active: selected } : x,
                ),
              );
            }
            return (
              <div className="extraTopic" key={point.id}>
                <label className="inlineCheck">
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={(e) => change(point, e.target.checked)}
                  />
                  Apply {point.label}
                  {!project.points.some((x) => x.id === point.id) && (
                    <span className="topicTag">New topic</span>
                  )}
                </label>
                <p>
                  {point.evidence
                    .map((s) => text.trim().slice(s.start, s.end))
                    .join(" ")}
                </p>
                {active && (
                  <Fields
                    item={point}
                    set={(next) => change(next, true)}
                    preview
                  />
                )}
              </div>
            );
          })}
          {candidate &&
            accepted.some((x) => x.id === "ordering" && x.link) &&
            candidate.points.find(
              (x) => x.id === "url" && x.status === "Confirmed",
            ) && (
              <div className="reply-context">
                Ordering URL ·{" "}
                {candidate.points.find((x) => x.id === "url")?.value}
              </div>
            )}
          <div className="diff">
            <strong>
              {accepted.map((x) => x.label).join(" · ") ||
                "Choose a change to approve"}
            </strong>
            {diffs((p) => tasks(p.points).map((x) => x.task), "task")}
            {diffs(
              (p) => questions(p.points).map((x) => x.question),
              "question",
            )}
            {candidate &&
              project.points.some(
                (x) => x.id === "url" && x.status === "Confirmed",
              ) &&
              !candidate.points.some((x) => x.id === "url") && (
                <div className="removed">
                  <Minus />
                  Remove the saved ordering URL
                </div>
              )}
            <small>
              The original message and previous replies stay in the review.
            </small>
          </div>
          <footer>
            <button
              type="button"
              className="secondary"
              onClick={() => set(null)}
            >
              Back
            </button>
            <button type="button" onClick={close}>
              Reject
            </button>
            <button className="primary" disabled={!ready}>
              Approve changes
            </button>
          </footer>
        </form>
      )}
    </Dialog>
  );
}
export function Help({ close }: { close: () => void }) {
  return (
    <Dialog title="How BriefReady works" close={close}>
      <p>
        Paste a website request or explore a sample. Choose Open project on the
        home screen to resume a saved file.
      </p>
      <div className="help">
        {(["Confirmed", "Unclear", "Missing"] as Status[]).map((status, i) => (
          <div key={status}>
            <Badge status={status} />
            <p>
              {
                [
                  "An explicit request, responsibility or exclusion. Only confirmed deliverables become tasks.",
                  "Wording needs clarification. Check the quote and ask the client before committing.",
                  "A decision has no supporting phrase yet. It stays open until you confirm it.",
                ][i]
              }
            </p>
          </div>
        ))}
      </div>
      <p>
        Select a row to check its source or edit it. Select words in the
        original request and choose <b>Add detail</b> to catch a missed phrase.
      </p>
      <p>
        Copy up to three questions at a time. Add the client’s reply to one
        topic. Check any other recognised answers you want to include, then
        approve or reject the preview.
      </p>
      <p>
        Open a conflicting launch date to choose an agreed date. Use{" "}
        <b>Compare scope</b> to see how the current brief differs from the
        original review.
      </p>
      <p className="note">
        <LockKeyhole />
        Local phrase rules can miss nuance. No messages are sent. Export your
        brief to share it, or save the project privately before closing this
        tab.
      </p>
      <footer>
        <button className="primary" onClick={close}>
          Got it
        </button>
      </footer>
    </Dialog>
  );
}
