export type Status = "Confirmed" | "Unclear" | "Missing";
export type Kind = "Work" | "Exclusion" | "Detail";
export type Source = { message: number; start: number; end: number };
export type Point = {
  id: string;
  label: string;
  value: string;
  status: Status;
  kind: Kind;
  evidence: Source[];
  question: string;
  priority: number;
  task: string;
  checked?: boolean;
  link?: boolean;
  edited?: boolean;
};
export type Project = {
  title: string;
  messages: string[];
  points: Point[];
  sample: boolean;
};
export const sampleText =
  "We need a one-page site with a menu and prices. We’ll send the photos. Add ordering if possible. No online payments. Can we launch ASAP?";
export const examples = [
  { name: "Café website", text: sampleText },
  {
    name: "Studio portfolio",
    text: "I want a modern portfolio website with a photo gallery and a contact form. No blog. We will provide all images and copy. Launch on 12 January. Our partner wants to launch on 22 January.",
  },
  {
    name: "Online shop",
    text: "We need a mobile-friendly online store with a product catalog and a shopping cart. Maybe add a newsletter signup. No online payments. Budget is ₹45,000. We will send the photos. Launch by 5 March.",
  },
];
type Rule = [string, string, string, RegExp];
const rules: Rule[] = [
  [
    "menu",
    "Menu",
    "Display the menu",
    /\b(?:food |restaurant )?menu(?:s)?(?: with prices| and prices| with pricing)?\b/i,
  ],
  [
    "ordering",
    "Online ordering",
    "Enable online ordering",
    /\b(?:online ordering|order(?:ing)? (?:system|button|link|page|form)|ordering|take orders|accept orders|online orders)\b/i,
  ],
  [
    "payments",
    "Online payments",
    "Accept online payments",
    /\b(?:(?:online |card |upi )?payments?(?: gateway| integration)?|stripe|razorpay|paypal)\b/i,
  ],
  [
    "contact",
    "Contact form",
    "Add a contact form",
    /\b(?:contact|enquiry|inquiry|lead capture) form\b/i,
  ],
  [
    "booking",
    "Booking",
    "Add online booking",
    /\b(?:appointment (?:booking|scheduling)|reservations?|bookings?)(?: system| form| calendar)?\b/i,
  ],
  [
    "gallery",
    "Gallery",
    "Build a gallery",
    /\b(?:(?:photo|image) )?galler(?:y|ies)\b/i,
  ],
  [
    "map",
    "Location map",
    "Show the location on a map",
    /\b(?:google |location |interactive )?maps?\b/i,
  ],
  ["blog", "Blog", "Set up the blog", /\bblog(?: section| page)?\b/i],
  [
    "pricing",
    "Pricing page",
    "Build the pricing page",
    /\bpricing (?:page|section|table)\b/i,
  ],
  [
    "testimonials",
    "Testimonials",
    "Display testimonials",
    /\b(?:customer )?testimonials?\b/i,
  ],
  [
    "commerce",
    "E-commerce",
    "Add e-commerce functionality",
    /\be-?commerce\b/i,
  ],
  [
    "catalog",
    "Product catalog",
    "Build the product catalog",
    /\b(?:product )?catalog(?:ue)?\b|\bproduct listings?\b/i,
  ],
  ["cart", "Shopping cart", "Add a shopping cart", /\b(?:shopping )?cart\b/i],
  ["checkout", "Checkout", "Build checkout", /\bcheck[ -]?out\b/i],
  [
    "faq",
    "FAQs",
    "Add frequently asked questions",
    /\b(?:faqs?|frequently asked questions)(?: section| page)?\b/i,
  ],
  [
    "newsletter",
    "Newsletter",
    "Add newsletter signup",
    /\bnewsletter(?: (?:sign[ -]?up|subscription|form))?\b/i,
  ],
  [
    "languages",
    "Languages",
    "Support the requested languages",
    /\b(?:bilingual|multilingual|(?:english|hindi|french|german|spanish|arabic|italian|japanese)(?: and | & |\/)(?:english|hindi|french|german|spanish|arabic|italian|japanese))\b/i,
  ],
  [
    "search",
    "Search",
    "Add search",
    /\b(?:site )?search(?: bar| feature| box| function)?\b(?! engine)/i,
  ],
  [
    "login",
    "Sign in",
    "Add user sign-in",
    /\b(?:user |member )?(?:log[ -]?in|sign[ -]?in|accounts?)\b/i,
  ],
  [
    "responsive",
    "Mobile layout",
    "Make the site mobile-friendly",
    /\b(?:responsive|mobile[ -]friendly|mobile[ -]first|mobile optimi[sz]ed|work(?:s)? (?:well )?on (?:mobile|phones))\b/i,
  ],
  [
    "registration",
    "Registration",
    "Add registration",
    /\b(?:event )?(?:registration|sign[ -]?up)(?: form| page)?\b/i,
  ],
  [
    "whatsapp",
    "WhatsApp",
    "Add a WhatsApp contact link",
    /\bwhatsapp(?: button| link| integration)?\b/i,
  ],
  ["chat", "Chat", "Add chat", /\b(?:chatbot|live chat|chat widget)\b/i],
  [
    "seo",
    "Search visibility",
    "Implement the requested SEO",
    /\b(?:seo|search engine optimi[sz]ation)\b/i,
  ],
  [
    "cms",
    "Content management",
    "Set up content management",
    /\b(?:cms|content management system)\b/i,
  ],
  ["analytics", "Analytics", "Set up analytics", /\b(?:google )?analytics\b/i],
  ["about", "About page", "Build the About page", /\babout(?: us)? page\b/i],
  ["home", "Home page", "Build the home page", /\bhome ?page\b/i],
  [
    "contactPage",
    "Contact page",
    "Build the contact page",
    /\bcontact(?: us)? page\b/i,
  ],
  ["video", "Video", "Include video", /\b(?:embedded )?videos?\b/i],
  [
    "social",
    "Social links",
    "Add social media links",
    /\bsocial (?:media )?(?:icons|links|buttons)\b/i,
  ],
  [
    "dashboard",
    "Dashboard",
    "Build the dashboard",
    /\b(?:admin )?dashboard\b/i,
  ],
];
const ask: Record<string, string> = {
  site: "What would you like us to build or change?",
  pages: "How many pages do you need, and what should each one cover?",
  features: "What should visitors be able to do on the site?",
  content: "Who will provide the text and images?",
  deadline: "What date are you aiming to launch?",
  approval: "What would you like to check before approving the site?",
  ordering:
    "Should the site show only the menu, link to an existing service or take orders itself?",
  url: "What URL should the order button open?",
  design:
    "Can you share a reference site and explain what you like about its design?",
  performance: "What load time should we aim for, and on which devices?",
  budget: "What budget range should the estimate stay within?",
};
const ranking: Record<string, number> = {
  site: 1,
  ordering: 2,
  url: 3,
  pages: 5,
  features: 6,
  deadline: 7,
  content: 8,
  approval: 9,
  design: 10,
  performance: 11,
};
const countPattern =
  /\b(?:a single|single|one|two|three|four|five|six|seven|eight|nine|ten|\d+)[ -]pages?\b/i;
const sitePattern =
  /\b(?:(?:restaurant|business|event|portfolio|café|cafe|company|school|travel|wedding|e-?commerce|personal|agency|shop) )?(?:web ?site|site|landing page|online store|web ?app|storefront|store|web page|portfolio)\b/i;
const no =
  /\b(?:no(?! later)|not|never|without|exclude|excluding|skip|avoid|drop|remove|omit|don['’]t|doesn['’]t|won['’]t|isn['’]t|leave out|out of scope|do not|leave .{0,40} off|not needed|not required)\b/i;
const vague =
  /\b(?:maybe|if (?:possible|applicable|needed|feasible|there.s time)|could possibly|might|possibly|optional|optionally|nice.to.have|not sure|unsure|perhaps|consider(?:ing)?|later(?! than)|can wait|eventually|ideally|potentially|would be nice|tbd|to be decided)\b/i;
const rush =
  /\b(?:asap|as soon as possible|quickly|soon|urgent(?:ly)?|fast turnaround|next week|next month|this week|this month|tomorrow|immediately|at the earliest)\b/i;
const design =
  /\b(?:modern|simple|beautiful|clean|sleek|attractive|stylish|professional|unique|minimal(?:ist)?|eye.catch(?:y|ing)|easy.to.use|user.friendly)\b/i;
const speed = /\b(?:fast|loads? quickly|quick loading|lightweight)\b/i;
const datePattern =
  /\b(?:(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\.? \d{1,2}(?:st|nd|rd|th)?(?:,? \d{4})?|\d{1,2}(?:st|nd|rd|th)? (?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)(?:,? \d{4})?|\d{4}-\d\d?-\d\d?|\d{1,2}[/.]\d{1,2}(?:[/.]\d{2,4})?|(?:in|within) (?:\d+|one|two|three|four) (?:business )?(?:days?|weeks?|months?)|(?:next |by )?(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday))\b/gi;
const launch =
  /\b(?:launch|ship|deliver(?:y|ed)?|finish|due|deadline|go live|goes live|live by|ready by|complete(?:d)? by|publish|release|need (?:this|it) by|by the)\b/i;
const external =
  /\b(?:link|redirect|point|url|external|existing (?:service|platform|page)|order button)\b/i;
const address = /https?:\/\/[^\s<>"']+/i;
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const tidy = (s: string) => s.replace(/[.!?]+$/, "").trim();
const questionFor = (id: string, label: string) =>
  ask[id] ||
  "Should we include " + label.toLowerCase() + " in the first version?";
export function point(
  id: string,
  label: string,
  value: string,
  status: Status,
  kind: Kind,
  span?: Source,
  task = "",
): Point {
  return {
    id,
    label,
    value,
    status,
    kind,
    evidence: span ? [span] : [],
    question: questionFor(id, label),
    priority: ranking[id] ?? 4,
    task,
  };
}
export function quote(p: Project, s: Source) {
  return p.messages[s.message].slice(s.start, s.end);
}
export function tasks(points: Point[]) {
  return points.filter(
    (i) => i.status === "Confirmed" && i.kind === "Work" && i.task.trim(),
  );
}
export function questions(points: Point[]) {
  return points
    .filter((i) => i.status !== "Confirmed")
    .sort((a, b) => a.priority - b.priority)
    .slice(0, 3);
}
export function output(p: Project, tab: string) {
  if (tab === "Checklist")
    return tasks(p.points)
      .map((i) => (i.checked ? "[x] " : "[ ] ") + i.task)
      .join("\n");
  if (tab === "Questions")
    return questions(p.points)
      .map((i, n) => n + 1 + ". " + i.question)
      .join("\n");
  const lines = [p.title];
  for (const [kind, name] of [
    ["Work", "Scope"],
    ["Detail", "Project details"],
    ["Exclusion", "Out of scope"],
    ["Open", "To be confirmed"],
  ]) {
    const items = p.points.filter((x) =>
      kind === "Open"
        ? x.status !== "Confirmed"
        : x.status === "Confirmed" && x.kind === kind,
    );
    if (items.length)
      lines.push(
        "",
        name,
        ...items.map((x) => "• " + (kind === "Open" ? x.label : x.value)),
      );
  }
  return lines.join("\n");
}

function clauses(text: string) {
  const pieces: { s: string; span: Source }[] = [];
  // Keep numeric separators and URLs intact. Positions refer to the untouched request.
  const split =
    /(?:[.!?](?=\s|$)|[\n;•]|,\s+(?=(?:but |we |I |no |not |maybe |please |just add |add |include |without |don't |don’t |launch |and (?:a |an |we |the |please )|budget |if possible,))|\s+(?:but|however|and(?=\s+(?:no |not |maybe |we |I |without |don't |don’t |if possible |possibly |go live |launch |our budget |please |just add )))(?:\s+|$))/gi;
  let start = 0;
  function add(end: number) {
    const raw = text.slice(start, end),
      s = raw.trim();
    if (s) {
      const index = start + raw.indexOf(s);
      pieces.push({
        s,
        span: { message: 0, start: index, end: index + s.length },
      });
    }
  }
  for (const m of text.matchAll(split)) {
    const at = m.index!;
    add(at + (/^[.!?]$/.test(m[0]) ? 1 : 0));
    start = at + m[0].length;
  }
  add(text.length);
  return pieces;
}

// Compare unambiguous month-name dates without guessing a year or a numeric locale.
function dateKey(raw: string) {
  const parts = raw
    .toLowerCase()
    .replace(/(\d)(?:st|nd|rd|th)\b/g, "$1")
    .replace(/[.,]/g, "")
    .split(/\s+/);
  const month = "jan feb mar apr may jun jul aug sep oct nov dec"
    .split(" ")
    .findIndex((m) => parts.some((word) => word.slice(0, 3) === m));
  const day = parts.find((x) => /^\d{1,2}$/.test(x));
  const year = parts.find((x) => /^\d{4}$/.test(x)) || "";
  return month >= 0 && day
    ? year + "-" + (month + 1) + "-" + Number(day)
    : raw.toLowerCase();
}

export function analyse(text: string): Point[] {
  const map = new Map<string, Point>();
  const dates = new Map<string, string>();
  function put(p: Point) {
    const old = map.get(p.id);
    if (!old) {
      map.set(p.id, p);
      return;
    }
    if (old.evidence.some((s) => s.start === p.evidence[0]?.start)) return;
    old.evidence.push(...p.evidence);
    if (
      old.kind !== p.kind ||
      old.status !== p.status ||
      (old.id === "site" &&
        countPattern.test(p.value) &&
        countPattern.test(old.value) &&
        p.value !== old.value)
    ) {
      old.status = "Unclear";
      old.question =
        "The request mentions different options for " +
        old.label.toLowerCase() +
        ". Which should we use?";
    } else if (p.kind === "Detail" && old.value !== p.value)
      old.value += " · " + p.value;
  }
  for (const { s, span } of clauses(text)) {
    const raw = tidy(s);
    if (!raw) continue;
    // Attach an optional qualifier to the final feature of an otherwise definite list.
    const optionalTail = s.match(
      /\s+(?:and|with|plus)\s+((?:(?!\s+(?:and|with|plus)\s+)[^,])+?)\s+(?:if (?:possible|applicable|needed|feasible)|is optional|would be nice)[.!]?$/i,
    );
    const tailStart =
      optionalTail && rules.some((r) => r[3].test(optionalTail[1]))
        ? optionalTail.index!
        : -1;
    const uncertain =
      vague.test(s) ||
      /\b(?:not sure|not decided|not certain|do we|can we|should we|undecided|possibly|might want|we may|would it)\b/i.test(
        s,
      ) ||
      (/\?$/.test(s) && !/^please /i.test(s));
    const excluded = no.test(s);
    const state: Status = uncertain ? "Unclear" : "Confirmed";
    const supplying =
      /\b(?:supply|suppl(?:y|ied)|provid(?:e|ed|ing)|send|share|writ(?:e|ing)|give|prepare|have|own|create the content|provide us with)\b/i.test(
        s,
      ) &&
      /\b(?:content|copy|photos?|images?|logo|text|assets|pictures?|writing|menu|descriptions?|videos?|translations?)\b/i.test(
        s,
      );
    const existing =
      /\b(?:already (?:have|got|use|take)|currently (?:have|use)|we have|we own|our existing)\b/i.test(
        s,
      ) &&
      !/\b(?:need|add|build|want|redesign|link to|replace|update)\b/i.test(s);
    const mentionSite = s.match(sitePattern)?.[0];
    const pages = s.match(countPattern)?.[0];
    const siteIsContext =
      (/\b(?:our|my|the) (?:current|old) (?:website|site)\b/i.test(s) &&
        !/\b(?:redesign|rebuild|revamp)\b/i.test(s)) ||
      (/\b(?:our|my|the|an) existing (?:site|website|store)\b/i.test(s) &&
        !/\b(?:rebuild|redesign|revamp)\b/i.test(s)) ||
      /^(?:our|the|my|this) (?:\w+ )?(?:web ?site|site) (?:needs?|should|must|has|is|will|requires?)\b/i.test(
        s,
      ) ||
      /\b(?:on|to|for|into) (?:my|the|our|an existing|this) (?:\w+ )?(?:site|website|store)\b/i.test(
        s,
      );
    const target =
      mentionSite &&
      !existing &&
      !siteIsContext &&
      !/\b(?:reference|example|similar|another|other) (?:site|website)/i.test(
        s,
      );
    if (target) {
      const redesign = /\b(?:redesign|revamp|rebuild)\b/i.test(s);
      const label =
        (pages
          ? pages
              .toLowerCase()
              .replace(/ /, "-")
              .replace(/pages$/, "page") + " "
          : "") +
        (mentionSite.toLowerCase() === "site"
          ? "website"
          : mentionSite!.toLowerCase());
      const task = (redesign ? "Redesign the " : "Build the ") + label;
      const stop = excluded && no.test(s.slice(0, s.search(sitePattern)));
      const websiteSpan =
        pages && s.search(countPattern) > s.search(sitePattern)
          ? span
          : {
              ...span,
              end: span.start + s.search(sitePattern) + mentionSite!.length,
            };
      const site = point(
        "site",
        "Website scope",
        cap(label) + (stop ? " excluded" : ""),
        tailStart > 0 ? "Confirmed" : state,
        stop ? "Exclusion" : "Work",
        websiteSpan,
        task,
      );
      put(site);
    } else if (pages && !existing)
      put(point("pages", "Page count", cap(pages), state, "Detail", span));
    if (pages && !existing) {
      const named = s.match(/\bpages?\s*[:(\-–—]\s*([^)!.?]+)/i);
      if (named && named[1].includes(",")) {
        const names = named[1].trim();
        const idx = span.start + s.indexOf(names);
        const listed = point(
          "pageList",
          "Page list",
          "Pages — " + names,
          state,
          "Work",
          { ...span, start: idx, end: idx + names.length },
          "Create pages for " + names,
        );
        listed.question = "Which pages should we include at launch?";
        put(listed);
      }
    }
    if (supplying) {
      const assigned =
        /\b(?:we|us|i|my|you|owner|client|team|designer|developer|they|our|company|agency)\b/i.test(
          s,
        );
      const roleText = raw.replace(
        /^(?:we(?:['’]ll| will)|I(?:['’]ll| will)) (?:send|share|provide|supply) /i,
        "Client supplies ",
      );
      const role = point(
        "content",
        "Content ownership",
        roleText,
        assigned && !uncertain ? "Confirmed" : "Unclear",
        "Detail",
        span,
      );
      if (
        !excluded &&
        /\b(?:you (?:must |will |should )?|please |you['’]ll )(?:write|supply|create|provide|prepare)/i.test(
          s,
        )
      ) {
        role.kind = "Work";
        role.task = raw;
      }
      put(role);
    }
    for (const [id, label, task, matcher] of rules) {
      const hit = s.match(matcher);
      if (!hit || existing) continue;
      const namedPages = map.get("pageList")?.evidence[0];
      if (
        namedPages &&
        span.start + hit.index! >= namedPages.start &&
        span.start + hit.index! < namedPages.end
      )
        continue;
      if (id === "login" && /bank accounts?/i.test(s)) continue;
      if (
        id === "registration" &&
        /newsletter sign/i.test(s) &&
        !/registration/i.test(s)
      )
        continue;
      if (
        supplying &&
        ["menu", "video"].includes(id) &&
        !/\b(?:add|show|display|include|embed)\b/i.test(s)
      )
        continue;
      if (id === "search" && /search engine/i.test(s)) continue;
      const before = s.slice(0, hit.index);
      const after = s.slice(hit.index! + hit[0].length);
      const omit =
        excluded &&
        (no.test(before) ||
          /^\s*(?:(?:is|are) )?(?:not |off|excluded|isn['’]t|won['’]t|out of scope)/i.test(
            after,
          ) ||
          /leave .* off/i.test(s));
      const ambiguous =
        (no.test(before) && /\band (?:a |an |include |add )$/i.test(before)) ||
        (uncertain && (tailStart < 0 || hit.index! >= tailStart)) ||
        /\b(?:discuss|think about|whether|decide|prefer|wondering)\b/i.test(s);
      let title = label,
        action = task;
      if (id === "menu" && /pric/i.test(hit[0])) {
        title = "Menu with prices";
        action = "Display the menu with prices";
      }
      if (
        id === "languages" ||
        id === "booking" ||
        id === "gallery" ||
        id === "pricing" ||
        id === "chat" ||
        (id === "payments" && !/online payments?/i.test(hit[0]))
      ) {
        title = cap(hit[0]);
        action =
          (id === "languages"
            ? "Support "
            : id === "payments"
              ? "Set up "
              : "Add ") + hit[0];
      }
      if (id === "languages") {
        const names = s.match(
          /\b(?:english|hindi|french|german|spanish|arabic|italian|japanese)(?: and | & |\/)(?:english|hindi|french|german|spanish|arabic|italian|japanese)\b/i,
        );
        if (names) {
          title = names[0];
          action = "Support " + names[0];
        } else action = "Provide a " + title.toLowerCase() + " site";
      }
      if (id === "newsletter" && !/signup|sign.up|subscription|form/i.test(s))
        action = "Include a newsletter";
      if (id === "ordering" && (external.test(s) || !!orderingUrl(s))) {
        title = "Order button";
        action = "Link the order button to the existing ordering page";
      }
      const featureSpan =
        target && !omit && !ambiguous && id !== "ordering" && id !== "languages"
          ? {
              ...span,
              start: span.start + hit.index!,
              end: span.start + hit.index! + hit[0].length,
            }
          : span;
      const item = point(
        id,
        label,
        omit ? title + " excluded" : title,
        ambiguous ? "Unclear" : "Confirmed",
        omit ? "Exclusion" : "Work",
        featureSpan,
        action,
      );
      if (id === "ordering")
        item.link = (external.test(s) || !!orderingUrl(s)) && !omit;
      put(item);
    }
    const foundDates = [
      ...s.replace(/https?:\/\/\S+/gi, "").matchAll(datePattern),
    ].map((m) => m[0]);
    const isLaunch =
      launch.test(s) ||
      (/\bby \w/i.test(s) && !supplying && foundDates.length > 0) ||
      /^(?:by |before |on |due )/i.test(s);
    if (
      (isLaunch && foundDates.length) ||
      (rush.test(s) && !/\b(?:load|reply|respond)\w* /i.test(s)) ||
      (isLaunch && !foundDates.length)
    ) {
      for (const d of foundDates) dates.set(dateKey(d), d);
      const when = point(
        "deadline",
        "Launch date",
        foundDates.length
          ? "Launch — " + foundDates.join(" or ")
          : "Launch date",
        foundDates.length &&
          !excluded &&
          !vague.test(s) &&
          !s.endsWith("?") &&
          !foundDates.some((d) => /\d[/.]\d/.test(d))
          ? "Confirmed"
          : "Unclear",
        "Detail",
        span,
      );
      put(when);
    } else if (foundDates.length && !supplying && !existing) {
      const d = point("date", "Date mentioned", raw, "Unclear", "Detail", span);
      d.question =
        "What milestone does " + foundDates.join(" or ") + " refer to?";
      put(d);
    }
    if (design.test(s))
      put(
        point(
          "design",
          "Design direction",
          "Design direction",
          "Unclear",
          "Detail",
          span,
        ),
      );
    if (speed.test(s))
      put(
        point(
          "performance",
          "Loading speed",
          "Loading speed",
          "Unclear",
          "Detail",
          span,
        ),
      );
    if (
      /\b(?:budget|cost limit|spend|price cap)\b|[₹$£€]\s*\d/i.test(s) &&
      !/\bmenu\b/i.test(s)
    )
      put(
        point(
          "budget",
          "Budget",
          raw,
          /\d/.test(s) && !uncertain ? "Confirmed" : "Unclear",
          "Detail",
          span,
        ),
      );
    if (
      /\b(?:approve|approval|sign[ -]?off|acceptance|done when|ready when|accept when)\b/i.test(
        s,
      )
    )
      put(
        point(
          "approval",
          "Approval criteria",
          raw,
          uncertain ||
            !/\b(?:when|after|once|if|must|requires?|check|test|works?|pass|criteria[: ]|before)\b/i.test(
              s,
            )
            ? "Unclear"
            : "Confirmed",
          "Detail",
          span,
        ),
      );
    if (
      /\b(?:wordpress|wix|shopify|webflow|squarespace|react|html|drupal|custom code|hosting|domain)\b/i.test(
        s,
      )
    )
      put(
        point("platform", "Technical constraints", raw, state, "Detail", span),
      );
  }
  const deadline = map.get("deadline");
  if (deadline && dates.size === 1)
    deadline.value = "Launch — " + [...dates.values()][0];
  if (deadline && dates.size > 1) {
    deadline.status = "Unclear";
    deadline.label = "Conflicting launch dates";
    deadline.question =
      "Which launch date should we use, " +
      [...dates.values()].map(cap).join(" or ") +
      "?";
    deadline.priority = 1;
  }
  function missing(id: string, label: string) {
    if (!map.has(id)) put(point(id, label, label, "Missing", "Detail"));
  }
  if (!map.has("site") && ![...map.values()].some((p) => p.kind === "Work"))
    missing("site", "Project scope");
  if (!countPattern.test(text) && !/\blanding page\b/i.test(text))
    missing("pages", "Page count");
  if (!rules.some((r) => map.has(r[0]) && map.get(r[0])!.kind !== "Exclusion"))
    missing("features", "Required features");
  missing("content", "Content ownership");
  missing("deadline", "Launch date");
  missing("approval", "Approval criteria");
  const items = [...map.values()];
  const order = map.get("ordering");
  if (order?.link && order.status === "Confirmed") {
    const url = text.match(address);
    if (
      url &&
      orderingUrl(text) &&
      order.evidence.some((s) => s.start <= url.index! && s.end > url.index!)
    )
      items.push(
        point(
          "url",
          "Ordering URL",
          orderingUrl(text),
          "Confirmed",
          "Detail",
          order.evidence[0],
        ),
      );
    else
      items.push(
        point("url", "Ordering URL", "Ordering URL", "Missing", "Detail"),
      );
  }
  return items.sort(
    (a, b) =>
      ["Confirmed", "Unclear", "Missing"].indexOf(a.status) -
      ["Confirmed", "Unclear", "Missing"].indexOf(b.status),
  );
}
export function start(text: string, title = "", sample = false): Project {
  return {
    title: title.trim() || "Website project",
    messages: [text],
    points: analyse(text),
    sample,
  };
}
export function replace(p: Project, id: string, next: Point | null) {
  const old = p.points.find((x) => x.id === id);
  let points = p.points
    .filter((x) => x.id !== id || next !== null)
    .map((x) => (x.id === id ? next! : x));
  if (next && !old) points.push(next);
  if (id === "ordering") {
    const keepUrl =
      next?.status === "Confirmed" && next.kind === "Work" && next.link;
    if (!keepUrl) points = points.filter((x) => x.id !== "url");
    else if (!points.some((x) => x.id === "url"))
      points.push(
        point("url", "Ordering URL", "Ordering URL", "Missing", "Detail"),
      );
  }
  return { ...p, points };
}

export function propose(p: Project, old: Point, text: string) {
  const message = text.trim();
  const span = { message: p.messages.length, start: 0, end: message.length };
  const positive =
    /^(?:yes|include it|go ahead|confirmed|sure|please do|ok)[.!, ]*$/i.test(
      message,
    );
  const omit =
    no.test(message) ||
    /^(?:nope|none|menu only|just (?:show )?the menu|only (?:show )?the menu|not now)\b/i.test(
      message,
    );
  const isFeature =
    old.kind === "Work" ||
    old.kind === "Exclusion" ||
    old.id === "pageList" ||
    rules.some((r) => r[0] === old.id) ||
    old.id === "site" ||
    old.id === "features";
  const kind: Kind =
    omit && isFeature ? "Exclusion" : isFeature ? "Work" : "Detail";
  let status: Status =
    vague.test(message) ||
    message.endsWith("?") ||
    /^(?:idk|unknown|not decided|not yet|we'll see|tbc|i don.t know|we don.t know)\b/i.test(
      message,
    )
      ? "Unclear"
      : "Confirmed";
  if (
    old.id === "deadline" &&
    ([...message.matchAll(datePattern)].length !== 1 || omit)
  )
    status = "Unclear";

  if (old.id === "url" && !orderingUrl(message)) status = "Unclear";
  if (
    old.id === "pages" &&
    !countPattern.test(message) &&
    !/^\d+$/.test(message)
  )
    status = "Unclear";
  if (/\b(?:not sure|undecided|don['’]t know|unsure)\b/i.test(message))
    status = "Unclear";
  if (!isFeature && (positive || /^(?:no|nope)[.! ]*$/i.test(message)))
    status = "Unclear";
  if (
    (old.id === "ordering" || old.id === "features" || old.id === "site") &&
    positive
  )
    status = "Unclear";
  if (
    old.id === "ordering" &&
    /\b(?:link|service)\b.*\b(?:or|instead of)\b.*\b(?:checkout|orders?|on.site)\b/i.test(
      message,
    )
  )
    status = "Unclear";
  if (old.id === "deadline" && /\d{1,2}[/.]\d{1,2}/.test(message))
    status = "Unclear";
  const link =
    old.id === "ordering" &&
    (external.test(message) || !!orderingUrl(message)) &&
    !omit;
  let value =
    kind === "Exclusion"
      ? old.label + " excluded"
      : positive
        ? old.label
        : old.label + " — " + tidy(message);
  let task =
    kind === "Work"
      ? positive
        ? old.task || "Include " + old.label.toLowerCase()
        : tidy(message)
      : "";
  if (link) {
    value = "Order button linking to the existing ordering page";
    task = "Link the order button to the existing ordering page";
  }
  if (
    old.id === "ordering" &&
    !link &&
    !omit &&
    !/\b(?:orders?|ordering|built.in|on the site|on.site|system|checkout)\b/i.test(
      message,
    )
  )
    status = "Unclear";
  if (old.id === "url" && orderingUrl(message)) value = orderingUrl(message);
  if (old.id === "deadline") value = "Launch date — " + tidy(message);
  if (
    old.id === "ordering" &&
    /\b(?:just (?:the )?menu|menu only|only show the menu|just show the menu|skip it|leave it out|no button)\b/i.test(
      message,
    )
  ) {
    return {
      ...old,
      value: "Online ordering excluded",
      status: "Confirmed" as Status,
      kind: "Exclusion" as Kind,
      link: false,
      task: "",
      evidence: [span],
      checked: false,
    };
  }
  if (
    !omit &&
    !positive &&
    !link &&
    old.id === "ordering" &&
    /\b(?:on[- ]?site|take orders (?:directly|ourselves)|built[- ]?in|own ordering)\b/i.test(
      message,
    )
  )
    task = "Enable on-site ordering";
  const item = {
    ...old,
    label: old.id === "deadline" ? "Launch date" : old.label,
    value,
    task,
    status,
    kind,
    link,
    checked: false,
    evidence: [span],
    edited: false,
    question: questionFor(old.id, old.label),
  };
  return item;
}
export function accept(p: Project, item: Point, text: string) {
  return approveSelected(p, [item], text);
}

// A client may answer several questions in one reply. Keep one immutable
// message and assign offsets relative to it, even for a partial approval.
export function replyOptions(
  project: Project,
  selected: Point,
  text: string,
): Point[] {
  const message = text.trim();
  const chunks = clauses(message);
  if (chunks.length < 2) return [propose(project, selected, message)];
  const parts = chunks.map(({ s, span }) => {
    const matched = analyse(s).filter(
      (p) =>
        p.evidence.length &&
        ["deadline", "content", "budget", "approval", "ordering"].includes(
          p.id,
        ),
    );
    const explicit =
      matched.length === 1 &&
      project.points.find((p) => p.id === matched[0].id);
    const target = explicit || selected;
    return { s, span: { ...span, message: project.messages.length }, target };
  });
  if (!parts.some((c) => c.target.id === selected.id)) {
    return [{ ...propose(project, selected, message), status: "Unclear" }];
  }
  const ids = [...new Set([selected.id, ...parts.map((c) => c.target.id)])];
  if (ids.length === 1) return [propose(project, selected, message)];
  return ids.map((id) => {
    const group = parts.filter((c) => c.target.id === id);
    const wording = group.map((c) => c.s).join(" ");
    const p = propose(project, group[0].target, wording);
    return { ...p, evidence: group.map((c) => c.span) };
  });
}
export function approveSelected(
  project: Project,
  items: Point[],
  raw: string,
): Project {
  if (items.length === 0) return project;
  const message = raw.trim();
  const next = { ...project, messages: [...project.messages, message] };
  return items.reduce((state, item) => {
    const wording = item.evidence
      .map((s) => message.slice(s.start, s.end))
      .join(" ");
    const changed = replace(state, item.id, item);
    if (
      item.id !== "ordering" ||
      item.status !== "Confirmed" ||
      item.kind !== "Work" ||
      !item.link
    )
      return changed;
    const link = orderingUrl(wording);
    if (!link) return changed;
    const source = item.evidence.find((s) =>
      message.slice(s.start, s.end).includes(link),
    );
    return replace(
      changed,
      "url",
      point("url", "Ordering URL", link, "Confirmed", "Detail", source),
    );
  }, next);
}
function orderingUrl(text: string) {
  const token = text.match(address)?.[0];
  if (!token) return "";
  const raw = token.replace(/[.,;!?)]+$/, "");
  try {
    const url = new URL(raw);
    if (!url.hostname.includes(".") || url.username || url.password) return "";
    return raw;
  } catch {
    return "";
  }
}
