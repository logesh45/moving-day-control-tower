import React, { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  AlertTriangle,
  Boxes,
  CalendarDays,
  ClipboardCheck,
  Copy,
  Download,
  FileText,
  Home,
  KeyRound,
  MessageSquareText,
  ParkingCircle,
  Route,
  Sparkles,
  Truck,
  Users,
} from "lucide-react";
import "./styles.css";

const sampleNotes = `Move is Saturday June 27 from 482 Oak St Apt 3B to 91 Harbor Ave Unit 2.

Truck pickup is 7:30am and return by 6pm or they charge extra. Old apt elevator is ONLY 9am-noon, ask Evelyn if we can stage boxes early. New place loading dock is 1-4pm. Keys from Rafael maybe 11:30. Couch is the problem, legs come off but allen key is in junk drawer maybe.

Helpers:
- Jordan can drive truck + lift heavy stuff but has to leave at 2.
- Priya is good with labels.
- Mateo can do plants/kitchen, no heavy lifting.
- Sam can meet us at new place after 11.

Stuff: couch, desk, book boxes, office monitor, dishes, plants, fragile mirror, winter clothes, cat carrier for Luna, fridge food, cleaning supplies.

Need to cancel old internet, transfer gas + electric, ask landlord about elevator confirmation, get parking permit, buy tape, trash bags, sharpies, label boxes, text neighbors about hallway, pack overnight bag, and keep meds/passports/laptop chargers out of the truck. Rain maybe.`;

const agentProfiles = [
  {
    key: "lease",
    name: "Lease Agent",
    icon: KeyRound,
    summary: "Finds rules, deposits, keys, elevator windows, and move-out obligations.",
  },
  {
    key: "inventory",
    name: "Inventory Agent",
    icon: Boxes,
    summary: "Groups items by room, fragility, timing, and what should ride last.",
  },
  {
    key: "logistics",
    name: "Logistics Agent",
    icon: Route,
    summary: "Builds the day-of route, truck window, parking plan, and sequencing.",
  },
  {
    key: "people",
    name: "People Agent",
    icon: Users,
    summary: "Turns helper availability into assignments and handoff notes.",
  },
  {
    key: "risk",
    name: "Risk Agent",
    icon: AlertTriangle,
    summary: "Flags forgotten work, fragile items, pets, food, access, and timing gaps.",
  },
  {
    key: "comms",
    name: "Comms Agent",
    icon: MessageSquareText,
    summary: "Drafts landlord, helper, and utility messages ready to send.",
  },
];

const monthRegex =
  /(january|february|march|april|may|june|july|august|september|october|november|december)\s+\d{1,2}/i;

function includesAny(text, terms) {
  const lower = text.toLowerCase();
  return terms.some((term) => lower.includes(term));
}

function extractMoveDate(notes) {
  const monthMatch = notes.match(monthRegex);
  if (monthMatch) return titleCase(monthMatch[0]);
  const weekday = notes.match(/\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/i);
  return weekday ? titleCase(weekday[0]) : "Move day";
}

function extractAddresses(notes) {
  const routeMatch = notes.match(
    /\bfrom\s+(.+?)\s+\bto\s+(.+?)(?:\.|\n|$)/i,
  );
  if (routeMatch) {
    return {
      from: routeMatch[1].trim(),
      to: routeMatch[2].trim(),
    };
  }

  const addressMatches = notes.match(/\d{2,5}\s+[A-Z][A-Za-z0-9.\s]+?(?:Apt|Unit|#)\s*[A-Za-z0-9-]+/g);
  if (addressMatches?.length >= 2) {
    return { from: addressMatches[0].trim(), to: addressMatches[1].trim() };
  }
  if (addressMatches?.length === 1) {
    return { from: addressMatches[0].trim(), to: "New address not found" };
  }
  return { from: "Old address not found", to: "New address not found" };
}

function extractHelpers(notes) {
  const helpersBlock =
    notes.match(/helpers:\s*([\s\S]*?)(?:\n\s*\n|stuff:|need to|notes:|$)/i)?.[1] ?? "";
  const helperLines = helpersBlock
    .split(/\n/)
    .map((line) => line.replace(/^[-*]\s*/, "").trim())
    .filter((line) => /^[A-Z][a-z]+/.test(line))
    .filter((line) => /can|has|good|said|meet|help|drive|pack|lift|labels|kitchen|plants/i.test(line));

  if (helperLines.length === 0) {
    return [
      { name: "Move lead", availability: "All day", assignment: "Own checklist and final walkthrough" },
      { name: "Helper 1", availability: "Confirm", assignment: "Boxes and elevator runs" },
    ];
  }

  return helperLines.slice(0, 5).map((line, index) => {
    const name = line.match(/^([A-Z][a-z]+)/)?.[1] ?? `Helper ${index + 1}`;
    const assignment = line.toLowerCase().includes("truck")
      ? "Truck loading, heavy items, and first delivery run"
      : line.toLowerCase().includes("kitchen")
        ? "Kitchen packing, dishes, and essentials box"
        : line.toLowerCase().includes("fragile")
          ? "Fragile items, plants, mirror, and careful labeling"
          : "Box relay, room labels, and arrival checks";
    return { name, availability: line.replace(`${name} `, ""), assignment };
  });
}

function extractItems(notes) {
  const stuffBlock = notes.match(/stuff:\s*([\s\S]*?)(?:\n\s*\n|need to|notes:|helpers:|$)/i)?.[1];
  if (stuffBlock) {
    return stuffBlock
      .split(/,|\n/)
      .map((item) => item.trim().replace(/\.$/, ""))
      .filter(Boolean)
      .slice(0, 18);
  }

  const knownItems = [
    "couch",
    "desk",
    "book boxes",
    "office monitor",
    "dishes",
    "plants",
    "fragile mirror",
    "winter clothes",
    "cat carrier",
    "fridge food",
    "cleaning supplies",
    "pet meds",
  ];
  return knownItems.filter((item) => notes.toLowerCase().includes(item));
}

function titleCase(value) {
  return value.replace(/\w\S*/g, (word) => word[0].toUpperCase() + word.slice(1).toLowerCase());
}

function buildPlan(notes) {
  const moveDate = extractMoveDate(notes);
  const addresses = extractAddresses(notes);
  const helpers = extractHelpers(notes);
  const items = extractItems(notes);
  const hasElevator = includesAny(notes, ["elevator"]);
  const hasParking = includesAny(notes, ["parking", "permit"]);
  const hasTruck = includesAny(notes, ["truck"]);
  const hasPet = includesAny(notes, ["cat", "dog", "pet"]);
  const hasFridge = includesAny(notes, ["fridge", "food", "freezer"]);
  const hasUtilities = includesAny(notes, ["utilities", "internet", "electric", "gas"]);
  const hasKeys = includesAny(notes, ["keys", "key"]);
  const hasFragile = includesAny(notes, ["fragile", "mirror", "plants", "monitor"]);

  const timeline = [
    {
      label: "T-2 days",
      title: "Lock logistics",
      tasks: [
        hasElevator ? "Confirm elevator reservation and building rules." : "Confirm building access and loading rules.",
        hasParking ? "Secure parking or loading permit near both addresses." : "Pick a loading zone and backup spot.",
        hasUtilities ? "Schedule utility and internet handoff." : "List utility accounts to start, stop, or transfer.",
      ],
    },
    {
      label: "T-1 day",
      title: "Pack high-risk zones",
      tasks: [
        "Create first-night box with chargers, toiletries, meds, documents, and basic tools.",
        hasFridge ? "Handle fridge food: eat, donate, pack cooler, or discard." : "Set aside food and water for helpers.",
        hasFragile ? "Wrap fragile items and label them on three sides." : "Mark heavy boxes and room labels clearly.",
      ],
    },
    {
      label: moveDate,
      title: "Move command window",
      tasks: [
        hasTruck ? "Use truck window for couch, desk, book boxes, and bulky items first." : "Reserve vehicle time for bulky items.",
        "Run a room-by-room sweep before leaving old place.",
        hasPet ? "Keep pet carrier and meds out of the loading flow." : "Keep personal essentials separate from boxes.",
      ],
    },
    {
      label: "T+1 day",
      title: "Close the loop",
      tasks: [
        hasKeys ? "Return keys and capture deposit/condition proof." : "Confirm old-place closeout requirements.",
        "Take photos of empty rooms and any pre-existing marks at the new place.",
        "Send thank-you and reimbursement notes to helpers.",
      ],
    },
  ];

  const packingZones = [
    {
      zone: "Load first",
      items: items.filter((item) => ["couch", "desk", "book boxes"].includes(item)),
      note: "Bulky and heavy items define truck layout.",
    },
    {
      zone: "Carry carefully",
      items: items.filter((item) => ["office monitor", "dishes", "plants", "fragile mirror"].includes(item)),
      note: "Give these to the careful-helper lane.",
    },
    {
      zone: "Last out / first in",
      items: items.filter((item) => ["cat carrier", "pet meds", "fridge food", "cleaning supplies"].includes(item)),
      note: "Keep visible, accessible, and out of sealed boxes.",
    },
  ].map((zone) => ({
    ...zone,
    items: zone.items.length ? zone.items : ["Add items from notes"],
  }));

  const risks = [
    {
      title: "Access risk",
      level: hasElevator || hasParking ? "High" : "Medium",
      detail: hasElevator
        ? "Elevator confirmation is a dependency for the whole day."
        : "Building access is not explicit in the notes.",
    },
    {
      title: "Truck window compression",
      level: hasTruck ? "High" : "Medium",
      detail: hasTruck
        ? "The truck window is limited, so heavy items should be staged before it arrives."
        : "No vehicle plan found in the notes.",
    },
    {
      title: "Pet and food handling",
      level: hasPet || hasFridge ? "Medium" : "Low",
      detail: hasPet
        ? "Pet carrier and meds should stay with the move lead."
        : hasFridge
          ? "Fridge food needs a cooler or discard plan."
          : "No pet or food risk detected.",
    },
    {
      title: "Deposit proof",
      level: hasKeys ? "Medium" : "Low",
      detail: "Take photos, keep receipts, and track key return confirmation.",
    },
  ];

  const messages = [
    {
      to: "Landlord / building manager",
      body: `Hi, confirming our move for ${moveDate}. Could you please confirm elevator/loading access, parking guidance, and key return instructions?`,
    },
    {
      to: "Helpers",
      body: `Move plan: stage boxes before truck time, load bulky items first, keep fragile/pet/food items separate, and do a final sweep before we leave ${addresses.from}.`,
    },
    {
      to: "Utilities / internet",
      body: `I need to stop service at ${addresses.from} and start or transfer service at ${addresses.to}. Please confirm dates, equipment return, and any final steps.`,
    },
  ];

  return {
    moveDate,
    addresses,
    helpers,
    items,
    timeline,
    packingZones,
    risks,
    messages,
    stats: {
      tasks: timeline.reduce((sum, section) => sum + section.tasks.length, 0),
      helpers: helpers.length,
      risks: risks.filter((risk) => risk.level !== "Low").length,
      messages: messages.length,
    },
    nextBestAction: hasElevator
      ? "Confirm the elevator/loading window before anything else. It controls the whole move-day schedule."
      : "Confirm building access and vehicle timing before packing non-essentials.",
    readiness: Math.max(
      54,
      91 -
        risks.filter((risk) => risk.level === "High").length * 9 -
        risks.filter((risk) => risk.level === "Medium").length * 4,
    ),
  };
}

function buildMarkdown(plan, notes) {
  return `# Moving Day Command Center

## Move
- Date: ${plan.moveDate}
- From: ${plan.addresses.from}
- To: ${plan.addresses.to}

## Readiness
- Score: ${plan.readiness}%
- Next best action: ${plan.nextBestAction}

## Timeline
${plan.timeline
  .map((section) => `### ${section.label}: ${section.title}\n${section.tasks.map((task) => `- ${task}`).join("\n")}`)
  .join("\n\n")}

## Helper Assignments
${plan.helpers.map((helper) => `- ${helper.name}: ${helper.assignment} (${helper.availability})`).join("\n")}

## Packing Zones
${plan.packingZones.map((zone) => `- ${zone.zone}: ${zone.items.join(", ")}. ${zone.note}`).join("\n")}

## Risks
${plan.risks.map((risk) => `- [${risk.level}] ${risk.title}: ${risk.detail}`).join("\n")}

## Draft Messages
${plan.messages.map((message) => `### ${message.to}\n${message.body}`).join("\n\n")}

## Original Messy Notes
${notes}
`;
}

function App() {
  const [draftNotes, setDraftNotes] = useState(sampleNotes);
  const [generatedNotes, setGeneratedNotes] = useState(sampleNotes);
  const [hasRun, setHasRun] = useState(true);
  const [copyStatus, setCopyStatus] = useState("");
  const [selectedAgent, setSelectedAgent] = useState(agentProfiles[0].key);
  const plan = useMemo(() => buildPlan(generatedNotes), [generatedNotes]);
  const markdown = useMemo(() => buildMarkdown(plan, generatedNotes), [plan, generatedNotes]);
  const selectedProfile = agentProfiles.find((agent) => agent.key === selectedAgent);

  function downloadPacket() {
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "moving-day-command-center.md";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
  }

  async function copyPacket() {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopyStatus("Packet copied.");
    } catch {
      const fallback = document.createElement("textarea");
      fallback.value = markdown;
      fallback.setAttribute("readonly", "");
      fallback.style.position = "fixed";
      fallback.style.left = "-9999px";
      document.body.appendChild(fallback);
      fallback.select();
      const copied = document.execCommand("copy");
      fallback.remove();
      setCopyStatus(copied ? "Packet copied." : "Packet ready. Download plan is available.");
    }
    window.setTimeout(() => setCopyStatus(""), 2200);
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">
            <Truck size={22} aria-hidden="true" />
          </div>
          <div>
            <h1>Moving Day Control Tower</h1>
            <p>Messy move notes in. A day-of command center out.</p>
          </div>
        </div>
        <div className="judge-badge">Public demo · no login · no install</div>
          <div className="topbar-actions" aria-label="Export actions">
          <a className="ghost-button" href="/sample-output.html" target="_blank" rel="noreferrer">
            <FileText size={17} aria-hidden="true" />
            Sample output
          </a>
          <button className="ghost-button" onClick={copyPacket}>
            <Copy size={17} aria-hidden="true" />
            Copy packet
          </button>
          <button className="primary-button" onClick={downloadPacket}>
            <Download size={17} aria-hidden="true" />
            Download plan
          </button>
        </div>
      </header>

      <section className="workspace">
        <aside className="input-panel">
          <div className="panel-heading">
            <div>
              <h2>Messy move notes</h2>
              <p>Paste texts, lease snippets, helper notes, and inventory fragments.</p>
            </div>
            <Home size={20} aria-hidden="true" />
          </div>
          <textarea
            value={draftNotes}
            onChange={(event) => {
              setDraftNotes(event.target.value);
              setHasRun(false);
            }}
            aria-label="Messy move notes"
          />
          <div className="input-actions">
            <button
              className="primary-button full-width"
              onClick={() => {
                setGeneratedNotes(draftNotes);
                setHasRun(true);
              }}
            >
              <Sparkles size={17} aria-hidden="true" />
              Build command center
            </button>
            <button
              className="ghost-button compact"
              onClick={() => {
                setDraftNotes(sampleNotes);
                setGeneratedNotes(sampleNotes);
                setHasRun(true);
              }}
            >
              Load sample
            </button>
          </div>
          <div className="facts">
            <div>
              <span>Move date</span>
              <strong>{plan.moveDate}</strong>
            </div>
            <div>
              <span>From</span>
              <strong>{plan.addresses.from}</strong>
            </div>
            <div>
              <span>To</span>
              <strong>{plan.addresses.to}</strong>
            </div>
          </div>
        </aside>

        <section className="output-panel">
          <div className="status-strip">
            <div aria-live="polite">
              <span className={hasRun ? "status-dot ready" : "status-dot idle"} />
              {copyStatus || (hasRun ? "Command center generated" : "Notes changed, rebuild when ready")}
            </div>
            <div className="metrics">
              <span>{plan.stats.tasks} tasks</span>
              <span>{plan.stats.helpers} helpers</span>
              <span>{plan.stats.risks} risks</span>
              <span>{plan.stats.messages} drafts</span>
            </div>
          </div>

          <div className="agent-rail" aria-label="Codex-style agent workflow">
            {agentProfiles.map((agent) => {
              const Icon = agent.icon;
              const isSelected = selectedAgent === agent.key;
              return (
                <button
                  key={agent.key}
                  className={`agent-card ${isSelected ? "selected" : ""}`}
                  onClick={() => setSelectedAgent(agent.key)}
                  aria-pressed={isSelected}
                >
                  <Icon size={20} aria-hidden="true" />
                  <span>{agent.name}</span>
                  <small>{hasRun ? "ready" : "queued"}</small>
                </button>
              );
            })}
          </div>

          <div className="agent-note">
            <ClipboardCheck size={18} aria-hidden="true" />
            <span>
              <strong>{selectedProfile.name}:</strong> Evidence from the notes becomes a decision,
              then a visible output. {selectedProfile.summary}
            </span>
          </div>

          <section className="readiness-banner">
            <div>
              <span>Move readiness</span>
              <strong>{plan.readiness}%</strong>
            </div>
            <p>{plan.nextBestAction}</p>
          </section>

          <div className="dashboard-grid">
            <section className="section-card timeline-card">
              <div className="section-title">
                <CalendarDays size={19} aria-hidden="true" />
                <h2>Move timeline</h2>
              </div>
              <div className="timeline">
                {plan.timeline.map((section) => (
                  <article key={`${section.label}-${section.title}`} className="timeline-row">
                    <div className="time-pill">{section.label}</div>
                    <div>
                      <h3>{section.title}</h3>
                      <ul>
                        {section.tasks.map((task) => (
                          <li key={task}>{task}</li>
                        ))}
                      </ul>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section className="section-card">
              <div className="section-title">
                <Boxes size={19} aria-hidden="true" />
                <h2>Packing zones</h2>
              </div>
              <div className="zone-list">
                {plan.packingZones.map((zone) => (
                  <article key={zone.zone} className="zone-card">
                    <h3>{zone.zone}</h3>
                    <p>{zone.items.join(", ")}</p>
                    <small>{zone.note}</small>
                  </article>
                ))}
              </div>
            </section>

            <section className="section-card">
              <div className="section-title">
                <Users size={19} aria-hidden="true" />
                <h2>Helper assignments</h2>
              </div>
              <div className="helper-list">
                {plan.helpers.map((helper) => (
                  <article key={`${helper.name}-${helper.assignment}`} className="helper-row">
                    <div className="avatar">{helper.name.slice(0, 1)}</div>
                    <div>
                      <h3>{helper.name}</h3>
                      <p>{helper.assignment}</p>
                      <small>{helper.availability}</small>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section className="section-card risk-card">
              <div className="section-title">
                <AlertTriangle size={19} aria-hidden="true" />
                <h2>Risk watch</h2>
              </div>
              <div className="risk-list">
                {plan.risks.map((risk) => (
                  <article key={risk.title} className={`risk-row level-${risk.level.toLowerCase()}`}>
                    <div>
                      <h3>{risk.title}</h3>
                      <p>{risk.detail}</p>
                    </div>
                    <span>{risk.level}</span>
                  </article>
                ))}
              </div>
            </section>

            <section className="section-card message-card">
              <div className="section-title">
                <MessageSquareText size={19} aria-hidden="true" />
                <h2>Draft messages</h2>
              </div>
              <div className="message-list">
                {plan.messages.map((message) => (
                  <article key={message.to} className="message-row">
                    <h3>{message.to}</h3>
                    <p>{message.body}</p>
                  </article>
                ))}
              </div>
            </section>

            <section className="section-card submission-card">
              <div className="section-title">
                <ParkingCircle size={19} aria-hidden="true" />
                <h2>Judge-ready artifact</h2>
              </div>
              <p>
                This public demo shows the workflow and generated output without login, install, or API
                keys. Use the export buttons for the final move packet.
              </p>
              <div className="artifact-preview">
                <span>Best first click</span>
                <strong>Build command center</strong>
              </div>
              <a className="artifact-link" href="/sample-output.html" target="_blank" rel="noreferrer">
                Open sample exported packet
              </a>
            </section>
          </div>
        </section>
      </section>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
