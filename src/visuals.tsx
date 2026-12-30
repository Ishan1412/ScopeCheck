import React from "react";
import {
  Check,
  CircleDashed,
  HelpCircle,
  LayoutTemplate,
  Image,
  CalendarDays,
  ShoppingBag,
  CreditCard,
  ClipboardCheck,
  AlignLeft,
  Globe2,
  Layers3,
  Palette,
  MapPin,
  Mail,
  Link2,
  Tag,
  NotebookText,
  MousePointerClick,
  Users,
  FileText,
} from "lucide-react";
import type { Point, Status } from "./engine.ts";

export function Logo() {
  return (
    <div className="brand flex items-center gap-2.5">
      <svg
        width="36"
        height="38"
        viewBox="0 0 38 40"
        fill="none"
        aria-hidden="true"
      >
        <rect
          x="2"
          y="7"
          width="26"
          height="31"
          rx="6"
          transform="rotate(-8 2 7)"
          fill="#b6a4ff"
        />
        <path
          fill="#6745ec"
          d="M8 7a6 6 0 016-6h11l11 11v18a6 6 0 01-6 6H14a6 6 0 01-6-6z"
        />
        <path d="M25 1v7a4 4 0 004 4h7" fill="#c7baff" />
        <path
          d="m15 21 4.5 4.5L29 16"
          stroke="white"
          strokeWidth="3.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      BriefReady
    </div>
  );
}
export function Plane() {
  return (
    <svg viewBox="0 0 174 125" className="plane" fill="none" aria-hidden="true">
      <g
        stroke="#a799ef"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.6"
      >
        <path
          d="M3 112c25 9 70-8 55-29-11-15-27 17-1 17 16 0 26-14 34-26"
          strokeDasharray="4 5"
        />
        <path d="M109 17v10m-5-5h10M51 49v8m-4-4h8m95 36v8m-4-4h8" />
        <circle cx="134" cy="105" r="2.2" />
        <circle cx="75" cy="29" r="1.8" />
      </g>
      <g stroke="#7350e8" strokeWidth="1.7" strokeLinejoin="round">
        <path d="M58 64 158 24l-32 73-24-20-22 10 6-18z" fill="#fcfbff" />
        <path d="m86 69 72-45-56 53-22 10z" fill="#c6b9ff" />
        <path d="m80 87 14-19 64-44-56 53z" fill="#ad99ff" />
        <path d="M94 68 158 24l-32 73z" fill="#e4ddff" />
        <path d="m80 87 14-19 8 9z" fill="#8667ed" />
      </g>
    </svg>
  );
}
export function Badge({ status }: { status: Status }) {
  const I =
    status === "Confirmed"
      ? Check
      : status === "Unclear"
        ? HelpCircle
        : CircleDashed;
  return (
    <span className={"badge " + status}>
      <I size={15} strokeWidth={status === "Confirmed" ? 2.7 : 2} />
      {status}
    </span>
  );
}
const icons: Record<string, typeof FileText> = {
  site: LayoutTemplate,
  menu: NotebookText,
  content: Image,
  deadline: CalendarDays,
  approval: ClipboardCheck,
  payments: CreditCard,
  ordering: ShoppingBag,
  pages: Layers3,
  features: MousePointerClick,
  design: Palette,
  map: MapPin,
  languages: Globe2,
  contact: Mail,
  url: Link2,
  budget: Tag,
  gallery: Image,
  registration: Users,
};
export function ItemIcon({ item }: { item: Point }) {
  const Icon = icons[item.id] || AlignLeft;
  return <Icon className="itemIcon" size={19} strokeWidth={1.85} />;
}
