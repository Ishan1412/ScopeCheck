import React, { useState, useMemo, useRef } from "react";
import {
  Coffee,
  Camera,
  ShoppingBag,
  CircleHelp,
  ScanText,
  FolderOpen,
  LockKeyhole,
  ClipboardPaste,
  Check,
  CircleDashed,
  FileText,
} from "lucide-react";
import { Logo } from "./visuals";
import { Help } from "./Dialogs";
import { start, examples, questions } from "./engine.ts";
import type { Project } from "./engine.ts";
import { restore, fileLimit } from "./project.ts";
import "./intake.css";

const choices = ["Café", "Studio", "Shop"];
const types = ["Confirmed", "Unclear", "Missing"] as const;
type Props = { open: (project: Project) => void; resume?: () => void };
export default function Intake({ open, resume }: Props) {
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [demo, choose] = useState(0);
  const [error, warn] = useState("");
  const [help, guide] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const source = useRef<HTMLTextAreaElement>(null);
  const typed = !!text.trim();
  const example = examples[demo];
  const preview = useMemo(
    () =>
      typed
        ? start(text.trim(), title)
        : start(example.text, example.name, true),
    [example, typed, title, text],
  );
  const first = questions(preview.points)[0];
  const rows = types
    .map((status) => preview.points.find((p) => p.status === status))
    .filter((p) => !!p);
  const icons = [Coffee, Camera, ShoppingBag];
  const Icon = typed ? FileText : icons[demo];
  async function load(file?: File) {
    if (!file) return;
    try {
      if (file.size > fileLimit) throw Error();
      open(restore(await file.text()));
    } catch {
      warn("Choose a valid .briefready.json project file smaller than 2 MB.");
    }
  }
  async function paste() {
    try {
      const s = await navigator.clipboard.readText();
      if (!s.trim() || s.length > 10000) throw Error();
      setText(s);
      warn("");
    } catch {
      warn(
        "Paste your request directly in the message box. The limit is 10,000 characters.",
      );
    }
    source.current?.focus();
  }
  return (
    <div className="intake">
      <header>
        <div className="wrap flex items-center justify-between">
          <Logo />
          <div className="startTools">
            <button
              className="quiet helpLink"
              aria-label="How it works"
              onClick={() => guide(true)}
            >
              <CircleHelp />
              <span>How it works</span>
            </button>
            {resume && (
              <button type="button" className="textBtn" onClick={resume}>
                Resume brief
              </button>
            )}
            <input
              hidden
              type="file"
              accept=".json,application/json"
              ref={input}
              aria-label="Load saved project"
              onChange={(e) => {
                void load(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
            <button
              className="secondary"
              aria-label="Open project"
              onClick={() => input.current?.click()}
            >
              <FolderOpen />
              <span>Open project</span>
            </button>
          </div>
        </div>
      </header>
      <main className="startMain">
        <div className="welcome">
          <h1>
            Turn a client message into <em>a clear brief.</em>
          </h1>
          <p>
            See what’s agreed, what’s missing and what to ask before you quote.
          </p>
        </div>
        <div className="intakeGrid">
          <form
            className="startForm"
            onSubmit={(e) => {
              e.preventDefault();
              if (typed) open(preview);
            }}
          >
            <label htmlFor="start-title">
              Project name <small>Optional</small>
            </label>
            <input
              type="text"
              id="start-title"
              placeholder="e.g. Willow Studio website"
              value={title}
              autoComplete="off"
              maxLength={80}
              onChange={(e) => setTitle(e.target.value)}
            />
            <div className="inputLabel">
              <label htmlFor="start-request">Client request</label>
              {!text ? (
                <button className="textBtn" type="button" onClick={paste}>
                  <ClipboardPaste size={16} />
                  Paste
                </button>
              ) : (
                <button
                  type="button"
                  className="quiet"
                  onClick={() => {
                    setText("");
                    source.current?.focus();
                  }}
                >
                  Clear
                </button>
              )}
            </div>
            <div className="requestBox">
              <textarea
                id="start-request"
                required
                rows={7}
                maxLength={10000}
                value={text}
                ref={source}
                placeholder="Paste a client email or chat here…"
                onChange={(e) => {
                  setText(e.target.value);
                  warn("");
                }}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && typed) {
                    e.preventDefault();
                    open(preview);
                  }
                }}
              />
              <div>
                <span>English website requests</span>
                <span>{text.length.toLocaleString()} / 10,000</span>
              </div>
            </div>
            {error && (
              <p role="alert" className="inputError">
                {error}
              </p>
            )}
            <button className="primary startBtn" disabled={!typed}>
              <ScanText />
              Review request
            </button>
          </form>
          <section
            className="previewPane"
            aria-label={typed ? "Live review" : "Example projects"}
          >
            <div className="previewTop">
              <h2>{typed ? "Live review" : "Try an example"}</h2>
              {!typed && (
                <div className="examples">
                  {choices.map((name, index) => (
                    <button
                      key={name}
                      aria-pressed={index === demo}
                      onClick={() => choose(index)}
                    >
                      {name}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="paper">
              <div className="paperTitle">
                <span>
                  <Icon size={21} />
                </span>
                <strong>{preview.title}</strong>
              </div>
              {!typed && <p className="excerpt">“{example.text}”</p>}
              <div className="summaryLines">
                {rows.map((row) => {
                  const I =
                    row.status === "Confirmed"
                      ? Check
                      : row.status === "Missing"
                        ? CircleDashed
                        : CircleHelp;
                  return (
                    <div key={row.status}>
                      <span className={"badge " + row.status}>
                        <I size={14} />
                        {row.status}
                      </span>
                      <span>
                        {row.status === "Confirmed" ? row.value : row.label}
                      </span>
                    </div>
                  );
                })}
              </div>
              {typed && first && (
                <div className="firstQuestion">
                  <strong>Ask first</strong>
                  <p>{first.question}</p>
                </div>
              )}
            </div>
            {typed ? (
              <p className="found" aria-live="polite">
                {preview.points.length} review points ·{" "}
                {preview.points.filter((p) => p.status !== "Confirmed").length}{" "}
                open decisions
              </p>
            ) : (
              <button className="explore" onClick={() => open(preview)}>
                <FileText size={17} />
                Explore {choices[demo].toLowerCase()} example
              </button>
            )}
          </section>
        </div>
        <p className="privacyLine">
          <LockKeyhole size={15} />
          Your request stays in this tab. Save a project file to return to it
          later.
        </p>
      </main>
      {help && <Help close={() => guide(false)} />}
    </div>
  );
}
