import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  CircleHelp,
  GitCompareArrows,
  Undo2,
  Redo2,
  Printer,
  Save,
  Mail,
  Plus,
  Download,
  ClipboardList,
  FileText,
  ListChecks,
  MessagesSquare,
  MessageSquareText,
  PenLine,
  LockKeyhole,
  Copy,
  Check,
  MessageCircle,
  Highlighter,
  ScanText,
  FileDown,
  CircleCheck,
} from "lucide-react";
import { Badge, Logo, ItemIcon, Plane } from "./visuals";
import { EditPoint, Dialog, Help, Reply, NewBrief } from "./Dialogs";
import {
  scopeChanges,
  changeSummary,
  point,
  tasks,
  questions,
  quote,
  output,
  replace,
} from "./engine.ts";
import type { Point, Project, Status, Source } from "./engine.ts";
import "./style.css";
import Intake from "./Intake";
import { snapshot, saveFile, clientNote } from "./project.ts";

const tabs = ["Review", "Project brief", "Checklist", "Questions"] as const;
type Tab = (typeof tabs)[number];
type Modal =
  | "Compare"
  | "Note"
  | "Save"
  | "New"
  | "Edit"
  | "Rename"
  | "Help"
  | "Reply"
  | "Point"
  | "Export"
  | "Copy"
  | null;
const filters = ["All", "Confirmed", "Unclear", "Missing"] as const;
function TextSource({
  p,
  number,
  active,
}: {
  p: Project;
  number: number;
  active?: Point;
}) {
  const body = p.messages[number];
  const ranges = p.points.flatMap((x) =>
    x.evidence
      .filter((s) => s.message === number)
      .map((s) => ({ ...s, item: x })),
  );
  const edges = [
    ...new Set([0, ...ranges.flatMap((s) => [s.start, s.end]), body.length]),
  ].sort((a, b) => a - b);
  return (
    <>
      {edges.slice(0, -1).map((start, i) => {
        const end = edges[i + 1],
          match = ranges.filter((s) => s.start <= start && s.end >= end);
        const focused = match.find((r) => r.item.id === active?.id);
        const src =
          focused || match.find((r) => r.item.status === "Unclear") || match[0];
        const text = body.slice(start, end);
        return src ? (
          <mark
            key={i}
            data-start={start}
            tabIndex={-1}
            className={src.item.status + (focused ? " focus" : "")}
          >
            {text}
          </mark>
        ) : (
          <React.Fragment key={i}>{text}</React.Fragment>
        );
      })}
    </>
  );
}
function App() {
  const [p, display] = useState<Project>({
    title: "",
    messages: [""],
    points: [],
    sample: false,
  });
  const [home, setHome] = useState(true);
  const [started, setStarted] = useState(false);
  const [past, remember] = useState<Project[]>([]);
  const [future, redoStack] = useState<Project[]>([]);
  const [pin, setPin] = useState<{ item: Point; index: number }>();
  const focusOrigin = useRef<HTMLElement | null>(null);
  const [tab, go] = useState<Tab>("Review");
  const [filter, filterBy] = useState<(typeof filters)[number]>("All");
  const [modal, show] = useState<Modal>(null);
  const [target, choose] = useState<Point>();
  const [active, hover] = useState<Point>();
  const [notice, tell] = useState("");
  const [selected, select] = useState<Source>();
  const [fallback, manual] = useState("");
  const [title, rename] = useState("");
  const textRef = useRef<HTMLDivElement>(null);
  const timer = useRef<number>();
  const changes = modal === "Compare" ? scopeChanges(p) : [];
  const list = tasks(p.points),
    top = questions(p.points);
  const visible = p.points.filter(
    (x) => filter === "All" || x.status === filter,
  );
  const open = p.points.filter((x) => x.status !== "Confirmed");
  const close = () => {
    show(null);
    hover(undefined);
  };
  const edit = (item: Point) => {
    focusOrigin.current = document.activeElement as HTMLElement;
    choose(item);
    show("Point");
  };
  const reply = (item = top[0] || p.points[0]) => {
    if (item) {
      choose(item);
      show("Reply");
    }
  };
  const notify = (s: string) => {
    tell(s);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => tell(""), 2600);
  };
  function setP(project: Project) {
    remember((v) => [...v.slice(-19), p]);
    redoStack([]);
    display(project);
    setPin(undefined);
  }
  function move(back: boolean) {
    const from = back ? past : future;
    if (!from.length) return;
    (back ? redoStack : remember)((v) => [...v, p]);
    (back ? remember : redoStack)(from.slice(0, -1));
    display(from[from.length - 1]);
    hover(undefined);
    select(undefined);
    setPin(undefined);
    filterBy("All");
    notify(back ? "Change undone" : "Change restored");
  }
  useEffect(() => {
    function keys(e: KeyboardEvent) {
      if (
        home ||
        modal ||
        !(e.metaKey || e.ctrlKey) ||
        e.altKey ||
        e.key.toLowerCase() !== "z"
      )
        return;
      if (
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLInputElement
      )
        return;
      e.preventDefault();
      move(!e.shiftKey);
    }
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  });
  function begin(project: Project) {
    display(project);
    remember([]);
    redoStack([]);
    choose(undefined);
    rename("");
    manual("");
    close();
    setStarted(true);
    setHome(false);
    go("Review");
    select(undefined);
    setPin(undefined);
    filterBy("All");
    window.requestAnimationFrame?.(() =>
      document.querySelector("main")?.scrollIntoView?.({ block: "nearest" }),
    );
  }
  function visit(item: Point, index: number) {
    close();
    setPin({ item, index });
  }
  useEffect(() => {
    if (!pin) return;
    const where = pin.item.evidence[pin.index];
    const mark = document.querySelector<HTMLElement>(
      '[data-source="' +
        where.message +
        '"] mark[data-start="' +
        where.start +
        '"]',
    );
    if (mark) {
      mark.scrollIntoView?.({ block: "center" });
      mark.focus({ preventScroll: true });
    }
  }, [pin]);
  const update = (project: Project) => {
    setP(project);
    close();
    select(undefined);
    filterBy("All");
  };
  function newDetail() {
    const wording = selected ? quote(p, selected).trim() : "";
    const detail = point(
      "custom-" + Date.now(),
      wording.slice(0, 65),
      wording.slice(0, 1500),
      selected ? "Unclear" : "Missing",
      "Detail",
      selected,
    );
    detail.question = wording
      ? "Could you clarify what you mean by “" + wording.slice(0, 130) + "”?"
      : "";
    edit(detail);
  }
  function selection() {
    const el = textRef.current,
      s = window.getSelection();
    if (
      el &&
      s?.rangeCount &&
      !s.isCollapsed &&
      el.contains(s.anchorNode) &&
      el.contains(s.focusNode)
    ) {
      const r = s.getRangeAt(0),
        before = r.cloneRange();
      before.selectNodeContents(el);
      before.setEnd(r.startContainer, r.startOffset);
      const start = before.toString().length;
      if (s.toString().trim())
        return select({ message: 0, start, end: start + s.toString().length });
    }
    select(undefined);
  }
  useEffect(() => {
    if (!modal) hover(undefined);
  }, [modal]);
  const full = () =>
    [
      output(p, "Project brief"),
      "Checklist",
      output(p, "Checklist") || "No confirmed deliverables yet.",
      "Questions",
      output(p, "Questions") || "No open questions.",
    ].join("\n\n");
  async function copy(text: string) {
    try {
      if (!navigator.clipboard?.writeText) throw Error("Manual copy");
      await navigator.clipboard.writeText(text);
      notify("Copied to clipboard");
    } catch {
      manual(text);
      show("Copy");
    }
  }
  function download(project = false) {
    try {
      saveFile(p, project ? snapshot(p) : full() + "\n", project);
      close();
      notify(project ? "Project file prepared" : "Export prepared");
    } catch {
      close();
      notify("Download failed. Try copying the brief.");
    }
  }
  function row(item: Point) {
    const description = item.evidence.length
      ? item.evidence.map((s) => "“" + quote(p, s) + "”").join(" · ")
      : item.edited && item.status !== "Missing"
        ? "Added manually"
        : "No mention in the request";
    return (
      <li key={item.id}>
        <button
          className="finding"
          onMouseEnter={() => hover(item)}
          onMouseLeave={() => hover(undefined)}
          onFocus={() => hover(item)}
          onBlur={() => hover(undefined)}
          onClick={() => edit(item)}
        >
          <ItemIcon item={item} />
          <span className="min-w-0 flex-1">
            <strong>
              {item.status === "Confirmed" ? item.value : item.label}
            </strong>
            <span className="quote" title={description}>
              {description}
            </span>
          </span>
          <Badge status={item.status} />
          <PenLine className="editIcon" size={16} />
        </button>
      </li>
    );
  }
  const action = (text: string, content: string) => (
    <button
      disabled={!content}
      className="secondary copyBtn"
      onClick={() => copy(content)}
    >
      <Copy />
      {text}
    </button>
  );
  const backToReview = () => {
    filterBy("All");
    go("Review");
  };
  if (home)
    return (
      <Intake
        open={begin}
        resume={started ? () => setHome(false) : undefined}
      />
    );
  return (
    <>
      <header>
        <div className="wrap flex items-center justify-between">
          <button
            className="brandHome"
            aria-label="Home and saved projects"
            onClick={() => {
              close();
              setHome(true);
            }}
          >
            <Logo />
          </button>
          <div className="flex gap-3 items-center">
            <button
              className="quiet helpLink"
              aria-label="How it works"
              onClick={() => show("Help")}
            >
              <CircleHelp />
              <span>How it works</span>
            </button>
            <button
              className="quiet saveTool"
              aria-label="Save project"
              title="Save project"
              onClick={() => show("Save")}
            >
              <Save />
              <span>Save project</span>
            </button>
            <button className="primary" onClick={() => show("New")}>
              <Plus />
              New brief
            </button>
          </div>
        </div>
      </header>
      <main className="wrap">
        <div className="intro flex items-center justify-between gap-3">
          <div className="min-w-0 flex items-center gap-3">
            <h1>{p.title}</h1>
            <button
              title="Rename project"
              aria-label="Rename project"
              className="icon"
              onClick={() => {
                rename(p.title);
                show("Rename");
              }}
            >
              <PenLine />
            </button>
            {p.sample && <span className="sample">Example</span>}
          </div>
          <div className="projectTools">
            <button
              aria-label="Undo"
              className="icon"
              disabled={!past.length}
              title="Undo (Ctrl+Z)"
              onClick={() => move(true)}
            >
              <Undo2 />
            </button>
            <button
              aria-label="Redo"
              className="icon"
              disabled={!future.length}
              title="Redo (Ctrl+Shift+Z)"
              onClick={() => move(false)}
            >
              <Redo2 />
            </button>
            <button
              className="quiet compareBtn"
              aria-label="Compare scope"
              onClick={() => show("Compare")}
            >
              <GitCompareArrows />
              Compare<span> scope</span>
            </button>
            <button
              className="secondary exportBtn"
              onClick={() => show("Export")}
            >
              <Download />
              Export<span> brief</span>
            </button>
          </div>
        </div>
        <nav
          aria-label="Project sections"
          className="flex justify-between items-center"
        >
          <div className="tabset">
            {tabs.map((name, i) => {
              const Icon = [ScanText, FileText, ListChecks, MessagesSquare][i];
              return (
                <button
                  key={name}
                  aria-current={name === tab ? "page" : undefined}
                  className={name === tab ? "active" : ""}
                  onClick={() => {
                    go(name);
                    hover(undefined);
                    select(undefined);
                  }}
                >
                  <Icon />
                  {name}
                  {i >= 2 && (
                    <span className="number">
                      {i === 2 ? list.length : top.length}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <span className="privacy">
            <LockKeyhole size={15} />
            Private to this tab
          </span>
        </nav>
        {pin && (
          <div className="sourcePin">
            <span>
              Showing evidence for <strong>{pin.item.label}</strong>
            </span>
            <button
              className="textBtn"
              onClick={() => {
                setPin(undefined);
                focusOrigin.current?.focus();
              }}
            >
              Back to item
            </button>
          </div>
        )}
        <div className="workspace">
          <aside>
            <section className="card sourceCard">
              <div className="sectionHead">
                <h2>
                  <MessageSquareText />
                  Client request
                </h2>
                <button className="quiet" onClick={() => show("Edit")}>
                  <PenLine />
                  Edit
                </button>
              </div>
              <div
                ref={textRef}
                className="message"
                tabIndex={0}
                aria-label="Original client request"
                data-source={0}
                onMouseUp={selection}
                onKeyUp={selection}
                onTouchEnd={() => window.setTimeout(selection, 100)}
              >
                <TextSource p={p} number={0} active={pin?.item || active} />
              </div>
              <div className="sourceFooter">
                {selected ? (
                  <button className="textBtn" onClick={newDetail}>
                    <Plus />
                    Add selected text
                  </button>
                ) : (
                  <span>
                    <Highlighter size={16} />
                    Select text to add a missed detail
                  </span>
                )}
              </div>
            </section>
            <section
              className={
                "card replyCard" + (p.messages.length === 1 ? " empty" : "")
              }
            >
              <h2>
                <MessagesSquare />
                Client replies
              </h2>
              {p.messages.length === 1 ? (
                <>
                  <p>Update the brief when your client answers a question.</p>
                  <Plane />
                </>
              ) : (
                <div className="history">
                  {p.messages.slice(1).map((s, i) => (
                    <blockquote key={i} data-source={i + 1}>
                      <small>Reply {i + 1}</small>
                      <TextSource
                        p={p}
                        number={i + 1}
                        active={pin?.item || active}
                      />
                    </blockquote>
                  ))}
                </div>
              )}
              <button
                className="replyBtn"
                disabled={!p.points.length}
                onClick={() => reply()}
              >
                <Plus />
                Add reply
              </button>
            </section>
          </aside>
          <div className="mainCard min-w-0">
            {tab === "Review" && (
              <section className="card review">
                <div className="sectionHead">
                  <h2>
                    <ClipboardList />
                    Scope review
                  </h2>
                  <button className="textBtn" onClick={newDetail}>
                    <Plus />
                    {selected ? "Add selected text" : "Add detail"}
                  </button>
                </div>
                <div className="filters" aria-label="Filter by status">
                  {filters.map((f) => (
                    <button
                      aria-pressed={filter === f}
                      className={filter === f ? "selected" : ""}
                      key={f}
                      onClick={() => filterBy(f)}
                    >
                      {f}
                      <span>
                        {f === "All"
                          ? p.points.length
                          : p.points.filter((x) => x.status === f).length}
                      </span>
                    </button>
                  ))}
                </div>
                {visible.length ? (
                  <ul>{visible.map(row)}</ul>
                ) : (
                  <div className="nothing">
                    <CircleCheck />
                    No {filter.toLowerCase()} details here.
                    <button onClick={backToReview} className="textBtn">
                      Show all details
                    </button>
                  </div>
                )}
              </section>
            )}
            {tab === "Project brief" && (
              <section className="card output">
                <div className="sectionHead">
                  <h2>
                    <FileText />
                    Project brief
                  </h2>
                  {action("Copy brief", output(p, tab))}
                </div>
                <div className="outputBody">
                  <h3>{p.title}</h3>
                  {["Work", "Detail", "Exclusion", "Open"].map(
                    (kind, index) => {
                      const items =
                        kind === "Open"
                          ? open
                          : p.points.filter(
                              (x) =>
                                x.status === "Confirmed" && x.kind === kind,
                            );
                      return items.length ? (
                        <div key={kind} className="briefGroup">
                          <h4>
                            {
                              [
                                "Scope",
                                "Project details",
                                "Out of scope",
                                "To be confirmed",
                              ][index]
                            }
                          </h4>
                          {items.map((it) => (
                            <button key={it.id} onClick={() => edit(it)}>
                              <span>
                                {kind === "Open" ? it.label : it.value}
                              </span>
                              <PenLine size={16} />
                            </button>
                          ))}
                        </div>
                      ) : null;
                    },
                  )}
                  <button className="textBtn mt-5" onClick={newDetail}>
                    <Plus />
                    Add detail
                  </button>
                </div>
              </section>
            )}
            {tab === "Checklist" && (
              <section className="card output">
                <div className="sectionHead">
                  <h2>
                    <ListChecks />
                    Checklist
                  </h2>
                  {action("Copy checklist", output(p, tab))}
                </div>
                <div className="outputBody">
                  <p>Only confirmed deliverables appear here.</p>
                  {list.length ? (
                    <>
                      <div className="progress">
                        <div
                          style={{
                            width:
                              (list.filter((x) => x.checked).length /
                                list.length) *
                                100 +
                              "%",
                          }}
                        />
                      </div>
                      <small>
                        {list.filter((x) => x.checked).length} of {list.length}{" "}
                        complete
                      </small>
                      {list.map((it) => (
                        <div className="task" key={it.id}>
                          <label>
                            <input
                              type="checkbox"
                              checked={!!it.checked}
                              onChange={() =>
                                setP(
                                  replace(p, it.id, {
                                    ...it,
                                    checked: !it.checked,
                                  }),
                                )
                              }
                            />
                            <span className={it.checked ? "done" : ""}>
                              {it.task}
                            </span>
                          </label>
                          <button
                            className="icon"
                            aria-label={"Edit " + it.label}
                            title="View source and edit"
                            onClick={() => edit(it)}
                          >
                            <PenLine />
                          </button>
                        </div>
                      ))}
                    </>
                  ) : (
                    <div className="nothing">
                      No deliverables confirmed yet.
                      <button className="textBtn" onClick={backToReview}>
                        Review scope
                      </button>
                    </div>
                  )}
                  <button className="textBtn mt-5" onClick={newDetail}>
                    <Plus />
                    Add detail
                  </button>
                </div>
              </section>
            )}
            {tab === "Questions" && (
              <section className="card output">
                <div className="sectionHead">
                  <h2>
                    <MessagesSquare />
                    Questions
                  </h2>
                  {action("Copy questions", output(p, tab))}
                </div>
                <div className="outputBody">
                  <p>
                    {open.length
                      ? "Ask about the decisions that affect the quote first. Up to three questions appear at a time."
                      : "There are no open decisions. Check the scope before you send the brief."}
                  </p>
                  {top.length > 0 && (
                    <button
                      className="textBtn mt-3"
                      onClick={() => show("Note")}
                    >
                      <Mail />
                      Draft client message
                    </button>
                  )}
                  {top.map((it, i) => (
                    <div className="question" key={it.id}>
                      <div className="flex items-center justify-between gap-2">
                        <strong>
                          {i + 1}. {it.label}
                        </strong>
                        <Badge status={it.status} />
                      </div>
                      <p>{it.question}</p>
                      <div className="flex gap-5 items-center">
                        <button className="textBtn" onClick={() => reply(it)}>
                          <MessageCircle />
                          Add reply
                        </button>
                        <button className="quiet" onClick={() => edit(it)}>
                          <PenLine />
                          Edit
                        </button>
                      </div>
                    </div>
                  ))}
                  {open.length > top.length && (
                    <button className="textBtn mt-4" onClick={backToReview}>
                      Review all {open.length} open decisions
                    </button>
                  )}
                </div>
              </section>
            )}
          </div>
        </div>
        <div className="footnote">
          <LockKeyhole size={14} />
          Processed in your browser. Save a project before reloading.
        </div>
      </main>
      {(modal === "New" || modal === "Edit") && (
        <NewBrief
          project={p}
          editing={modal === "Edit"}
          close={close}
          save={(next) => {
            begin(next);
            notify("Request reviewed");
          }}
        />
      )}
      {modal === "Help" && <Help close={close} />}
      {modal === "Rename" && (
        <Dialog close={close} title="Rename project">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (title.trim()) update({ ...p, title: title.trim() });
            }}
          >
            <label>
              Project name
              <input
                required
                maxLength={80}
                value={title}
                onChange={(e) => rename(e.target.value)}
              />
            </label>
            <footer>
              <button type="button" onClick={close}>
                Cancel
              </button>
              <button className="primary" disabled={!title.trim()}>
                Rename
              </button>
            </footer>
          </form>
        </Dialog>
      )}
      {modal === "Point" && target && (
        <EditPoint
          item={target}
          project={p}
          close={close}
          reply={reply}
          visit={visit}
          onSave={(item) => {
            update(replace(p, target.id, item));
            notify(item ? "Detail saved" : "Detail removed");
          }}
        />
      )}
      {modal === "Reply" && target && (
        <Reply
          item={target}
          project={p}
          close={close}
          save={(next) => {
            update(next);
            notify("Brief and checklist updated");
          }}
        />
      )}
      {modal === "Compare" && (
        <Dialog title="Changes since the original request" close={close}>
          {changes.length ? (
            <>
              <p>
                Compare the first review with the current brief. Ticking off a
                task leaves the scope unchanged.
              </p>
              <ol className="changes">
                {changes.map((row) => (
                  <li key={row.id}>
                    <div>
                      <span className={"changeTag " + row.change}>
                        {row.change}
                      </span>
                      <strong>{row.label}</strong>
                    </div>
                    {row.before && (
                      <p>
                        <b>Before</b> {row.before}
                      </p>
                    )}
                    {row.after && (
                      <p>
                        <b>Now</b> {row.after}
                      </p>
                    )}
                  </li>
                ))}
              </ol>
              <p className="muted">
                Review the wording before sharing. The summary only includes
                changed decisions.
              </p>
            </>
          ) : (
            <p>
              The scope matches the first review. Approve a reply or edit a
              detail to see changes here.
            </p>
          )}
          <footer>
            <button className="secondary" onClick={close}>
              Done
            </button>
            {!!changes.length && (
              <button
                className="primary"
                onClick={() => copy(changeSummary(p, changes))}
              >
                <Copy />
                Copy changes
              </button>
            )}
          </footer>
        </Dialog>
      )}
      {modal === "Note" && <ClientMessage p={p} close={close} copy={copy} />}
      {modal === "Save" && (
        <Dialog title="Save private project" close={close}>
          <p>
            This file includes the original request, replies and decisions. Keep
            it private. Open it from the home screen to pick up where you left
            off.
          </p>
          <p className="note">
            <LockKeyhole />
            To share a clean copy with a client, use Export brief.
          </p>
          <footer>
            <button type="button" className="secondary" onClick={close}>
              Cancel
            </button>
            <button className="primary" onClick={() => download(true)}>
              <Save />
              Save project file
            </button>
          </footer>
        </Dialog>
      )}
      {modal === "Export" && (
        <Dialog close={close} title="Export brief">
          <p>
            Includes the brief, current checklist and priority questions.
            Original messages are left out.
          </p>
          <pre>{full()}</pre>
          <footer>
            {action("Copy all", full())}
            <button
              className="secondary"
              type="button"
              onClick={() => {
                close();
                window.requestAnimationFrame(() => window.print());
              }}
            >
              <Printer />
              Print / PDF
            </button>
            <button className="primary" onClick={() => download()}>
              <FileDown />
              Download .txt
            </button>
          </footer>
        </Dialog>
      )}
      {modal === "Copy" && (
        <Dialog close={close} title="Copy text">
          <p>
            Clipboard access is unavailable. Select the text and use your
            device’s copy command.
          </p>
          <textarea
            aria-label="Copy text"
            rows={9}
            readOnly
            value={fallback}
            onFocus={(e) => e.target.select()}
          />
          <footer>
            <button className="primary" onClick={close}>
              Done
            </button>
          </footer>
        </Dialog>
      )}
      <article className="printBrief">
        <h1>{p.title}</h1>
        <p>Project brief</p>
        <pre>{full().slice(p.title.length).trim()}</pre>
      </article>
      <div role="status" aria-live="polite" className={notice ? "toast" : ""}>
        {notice && (
          <>
            <Check size={18} />
            {notice}
          </>
        )}
      </div>
    </>
  );
}
function ClientMessage({
  p,
  close,
  copy,
}: {
  p: Project;
  close: () => void;
  copy: (s: string) => Promise<void>;
}) {
  const [draft, set] = useState(clientNote(p));
  return (
    <Dialog title="Draft client message" close={close}>
      <p>Make any edits before copying. Nothing is sent automatically.</p>
      <label>
        Message
        <textarea
          rows={10}
          value={draft}
          onChange={(e) => set(e.target.value)}
        />
      </label>
      <footer>
        <button onClick={close} className="secondary">
          Cancel
        </button>
        <button
          className="primary"
          disabled={!draft.trim()}
          onClick={() => {
            close();
            void copy(draft);
          }}
        >
          <Copy />
          Copy message
        </button>
      </footer>
    </Dialog>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
