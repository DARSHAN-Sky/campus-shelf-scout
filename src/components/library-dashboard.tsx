import { Fragment, useMemo, useState, type ChangeEvent } from "react";
import {
  Activity,
  Armchair,
  ArrowRight,
  BookMarked,
  BookOpen,
  BrainCircuit,
  Building2,
  CheckCircle2,
  ChevronRight,
  CircleAlert,
  Clock3,
  CreditCard,
  MessageSquarePlus,
  FileText,
  GraduationCap,
  LibraryBig,
  MapPin,
  Search,
  Sparkles,
  Upload,
  Wifi,
  Workflow,
  type LucideIcon,
} from "lucide-react";

import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import {
  libraryCatalog,
  libraryZones,
  scenarioPresets,
  syllabusPresets,
  type LibraryZone,
  type ScenarioId,
} from "@/lib/library-data";
import { createSeatMap, extractSyllabusTopics, getZoneRecommendation, rankBooks } from "@/lib/library-logic";
import { MembershipPanel } from "@/components/membership-panel";
import { FeedbackPanel } from "@/components/feedback-panel";

type DashboardTab = "occupancy" | "catalog" | "architecture" | "membership" | "feedback";
type ActiveScenario = ScenarioId | "custom";

const dashboardTabs: { id: DashboardTab; label: string; shortLabel: string; icon: LucideIcon }[] = [
  { id: "occupancy", label: "Live seat tracker", shortLabel: "Seat tracker", icon: Activity },
  { id: "catalog", label: "Book & syllabus finder", shortLabel: "Book finder", icon: BookOpen },
  { id: "membership", label: "Membership & Reminders", shortLabel: "Membership & Reminders", icon: CreditCard },
  { id: "feedback", label: "Feedback & Requests", shortLabel: "Feedback & Requests", icon: MessageSquarePlus },
  { id: "architecture", label: "AI architecture & tools", shortLabel: "AI workflow", icon: Workflow },
];

const scenarioSeed: Record<ScenarioId, number> = { quiet: 1, peak: 2, afternoon: 3 };

function MetricCard({
  label,
  value,
  detail,
  icon: Icon,
  tone,
}: {
  label: string;
  value: string;
  detail: string;
  icon: LucideIcon;
  tone: "primary" | "success" | "warning";
}) {
  const iconTone =
    tone === "success" ? "bg-success/10 text-success" : tone === "warning" ? "bg-warning/15 text-warning" : "bg-primary/10 text-primary";

  return (
    <article className="metric-card rounded-2xl border border-border bg-card p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-foreground">{value}</p>
          <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
        </div>
        <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${iconTone}`}>
          <Icon aria-hidden="true" className="h-5 w-5" />
        </span>
      </div>
    </article>
  );
}

function LibraryDashboard() {
  const [activeTab, setActiveTab] = useState<DashboardTab>("occupancy");
  const [suggestion, setSuggestion] = useState({ title: "", version: 0 });
  const [demoMode, setDemoMode] = useState(true);
  const [zoneId, setZoneId] = useState<LibraryZone["id"]>("main");
  const [activeScenario, setActiveScenario] = useState<ActiveScenario>("quiet");
  const [totalCapacity, setTotalCapacity] = useState(24);
  const [seatStatus, setSeatStatus] = useState(() => createSeatMap(24, 7, scenarioSeed.quiet));
  const [searchText, setSearchText] = useState("");
  const [syllabusText, setSyllabusText] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [resultSource, setResultSource] = useState("Full catalog");
  const [pdfStatus, setPdfStatus] = useState("");
  const [isReadingPdf, setIsReadingPdf] = useState(false);

  const currentZone = libraryZones.find((zone) => zone.id === zoneId) ?? libraryZones[0]!;
  const occupiedSeats = seatStatus.filter(Boolean).length;
  const availableSeats = Math.max(0, totalCapacity - occupiedSeats);
  const occupancyPercent = totalCapacity > 0 ? Math.round((occupiedSeats / totalCapacity) * 100) : 0;
  const recommendation = getZoneRecommendation(currentZone, occupiedSeats, totalCapacity);
  const activeScenarioLabel =
    scenarioPresets.find((scenario) => scenario.id === activeScenario)?.label ?? "Custom simulation";

  const bookMatches = useMemo(() => {
    if (!appliedSearch.trim()) return libraryCatalog.map((book) => ({ book, score: 0 }));
    return rankBooks(appliedSearch).filter((match) => match.score > 0.015);
  }, [appliedSearch]);
  const extractedTopics = useMemo(() => extractSyllabusTopics(appliedSearch), [appliedSearch]);

  function applyScenario(scenarioId: ScenarioId) {
    const scenario = scenarioPresets.find((preset) => preset.id === scenarioId);
    if (!scenario) return;
    setActiveScenario(scenarioId);
    setSeatStatus(
      createSeatMap(totalCapacity, Math.round(totalCapacity * scenario.occupancyRatio), scenarioSeed[scenarioId]),
    );
  }

  function selectZone(zone: LibraryZone) {
    const ratio =
      activeScenario === "custom"
        ? occupiedSeats / Math.max(1, totalCapacity)
        : (scenarioPresets.find((scenario) => scenario.id === activeScenario)?.occupancyRatio ?? 0.29);
    const nextOccupied = Math.round(zone.capacity * ratio);
    setZoneId(zone.id);
    setTotalCapacity(zone.capacity);
    setSeatStatus(createSeatMap(zone.capacity, nextOccupied, zone.capacity));
  }

  function turnDemoModeOn() {
    setZoneId("main");
    setActiveScenario("quiet");
    setTotalCapacity(libraryZones[0]!.capacity);
    setSeatStatus(createSeatMap(libraryZones[0]!.capacity, 7, scenarioSeed.quiet));
    setSearchText("");
    setSyllabusText("");
    setAppliedSearch("");
    setResultSource("Full catalog");
  }

  async function handlePdfUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    const input = event.currentTarget;
    if (!file) return;

    if (file.type !== "application/pdf" && !file.name.toLocaleLowerCase("en").endsWith(".pdf")) {
      setPdfStatus("Please choose a PDF syllabus.");
      input.value = "";
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      setPdfStatus("This PDF is over 20 MB. Try a smaller syllabus file.");
      input.value = "";
      return;
    }

    setIsReadingPdf(true);
    setPdfStatus("");
    try {
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
      const document = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
      const pageTexts: string[] = [];
      for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
        const page = await document.getPage(pageNumber);
        const content = await page.getTextContent();
        pageTexts.push(content.items.map((item) => ("str" in item ? item.str : "")).join(" "));
      }
      const extractedText = pageTexts.join("\n").trim();
      if (!extractedText) {
        setPdfStatus("This PDF has no selectable text. Paste the syllabus text to match books.");
      } else {
        setSyllabusText(extractedText);
        setAppliedSearch(extractedText);
        setResultSource(`PDF syllabus · ${document.numPages} ${document.numPages === 1 ? "page" : "pages"}`);
        setPdfStatus("Syllabus text extracted in this browser. Matching books are shown below.");
      }
    } catch {
      setPdfStatus("That PDF could not be read. Try a text-based PDF or paste the syllabus instead.");
    } finally {
      setIsReadingPdf(false);
      input.value = "";
    }
  }

  function handleSearchSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAppliedSearch(searchText.trim());
    setResultSource(searchText.trim() ? "Catalog search" : "Full catalog");
  }

  function handleSyllabusMatch() {
    setAppliedSearch(syllabusText.trim());
    setResultSource(syllabusText.trim() ? "Syllabus match" : "Full catalog");
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <aside className="dashboard-sidebar fixed inset-y-0 left-0 z-30 flex w-[264px] flex-col overflow-y-auto border-r border-sidebar-border px-5 py-6 text-sidebar-foreground">
        <div className="border-b border-sidebar-border pb-6">
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.19em] text-sidebar-primary">
            Rathinam Technical Campus
          </p>
          <p className="mt-2 text-lg font-semibold leading-tight tracking-tight">Smart Library</p>
          <p className="mt-1 text-xs text-sidebar-foreground/65">Department of AI &amp; ML</p>
        </div>

        <div className="mt-6">
          <p className="mb-3 px-2 text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-sidebar-foreground/55">
            Library tools
          </p>
          <nav aria-label="Dashboard sections" className="grid gap-1.5">
            {dashboardTabs.map((tab) => {
              const Icon = tab.icon;
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-current={isSelected ? "page" : undefined}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition-colors ${
                    isSelected
                      ? "bg-sidebar-accent text-sidebar-accent-foreground shadow-sm"
                      : "text-sidebar-foreground/75 hover:bg-sidebar-accent/70 hover:text-sidebar-foreground"
                  }`}
                  onClick={() => setActiveTab(tab.id)}

                >
                  <Icon aria-hidden="true" className="h-[18px] w-[18px] shrink-0" />
                  <span className="min-w-0 flex-1">{tab.shortLabel}</span>
                  {isSelected && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-sidebar-primary" />}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="mt-8 rounded-2xl border border-sidebar-border bg-sidebar-accent/45 p-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-sidebar-foreground/65">
              Campus library stats
            </p>
            <LibraryBig aria-hidden="true" className="h-4 w-4 text-sidebar-primary" />
          </div>
          <div className="mt-4 grid gap-3">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm text-sidebar-foreground/75">Total capacity</span>
              <span className="font-semibold tabular-nums">240</span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm text-sidebar-foreground/75">Open zones</span>
              <span className="font-semibold tabular-nums">3</span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm text-sidebar-foreground/75">Active AI models</span>
              <span className="font-semibold tabular-nums" title="Two local demonstration pipelines are active">
                2
              </span>
            </div>
          </div>
          <p className="mt-4 border-t border-sidebar-border pt-3 text-[0.68rem] leading-relaxed text-sidebar-foreground/55">
            Campus-wide figures shown for this demo.
          </p>
        </div>

        <div className="mt-auto pt-6">
          <div className="rounded-2xl border border-sidebar-border bg-sidebar-accent/45 p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold">Demo Mode</p>
                <p className="mt-1 text-[0.7rem] leading-relaxed text-sidebar-foreground/60">
                  Explore with sample library data
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-label="Demo Mode"
                aria-checked={demoMode}
                className={`demo-switch ${demoMode ? "is-on" : ""}`}
                onClick={() => {
                  if (!demoMode) turnDemoModeOn();
                  setDemoMode((current) => !current);
                }}
              >
                <span className="demo-switch-thumb" />
              </button>
            </div>
            <div className="mt-4 flex items-center gap-2 text-[0.68rem] text-sidebar-foreground/60">
              <span className={`h-1.5 w-1.5 rounded-full ${demoMode ? "bg-sidebar-primary" : "bg-sidebar-foreground/35"}`} />
              {demoMode ? "Sample data loaded" : "Sample data remains editable"}
            </div>
          </div>
          <p className="mt-5 px-1 text-[0.68rem] text-sidebar-foreground/45">
            Rathinam Technical Campus · AI &amp; ML
          </p>
        </div>
      </aside>

      <main className="min-h-screen ml-[264px]">
        <div className="mx-auto max-w-[1480px] px-8 py-7 xl:px-10">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-5">
            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <span>Campus</span>
              <ChevronRight aria-hidden="true" className="h-3.5 w-3.5" />
              <span className="text-foreground">Library intelligence</span>
            </div>
            <div className="flex items-center gap-2 rounded-full border border-success/20 bg-success/5 px-3 py-1.5 text-[0.7rem] font-semibold text-success">
              <span className="h-1.5 w-1.5 rounded-full bg-success" />
              Interactive demo
            </div>
          </div>

          <header className="flex flex-wrap items-end justify-between gap-5 py-8">
            <div className="max-w-3xl">
              <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                <GraduationCap aria-hidden="true" className="h-4 w-4" />
                Department of AI &amp; ML
              </div>
              <h1 className="text-3xl font-semibold tracking-tight sm:text-[2.4rem]">
                RTC Smart Library Assistant
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
                Find a focused seat, locate the right textbook, and see how the library intelligence demo works.
              </p>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3 shadow-sm">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">
                <Building2 aria-hidden="true" className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground">Campus workspace</p>
                <p className="mt-0.5 text-sm font-semibold">Rathinam Technical Campus</p>
              </div>
            </div>
          </header>

          <div role="tablist" aria-label="Library dashboard" className="dashboard-tabs">
            {dashboardTabs.map((tab) => {
              const Icon = tab.icon;
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-controls={`panel-${tab.id}`}
                  tabIndex={isSelected ? 0 : -1}
                  className={`dashboard-tab ${isSelected ? "is-active" : ""}`}
                  onClick={() => setActiveTab(tab.id)}
                  onKeyDown={(event) => {
                    const index = dashboardTabs.findIndex((item) => item.id === tab.id);
                    const nextIndex = event.key === "ArrowRight" ? (index + 1) % dashboardTabs.length : event.key === "ArrowLeft" ? (index - 1 + dashboardTabs.length) % dashboardTabs.length : event.key === "Home" ? 0 : event.key === "End" ? dashboardTabs.length - 1 : -1;
                    if (nextIndex < 0) return;
                    event.preventDefault();
                    const next = dashboardTabs[nextIndex];
                    if (next) { setActiveTab(next.id); document.getElementById(`tab-${next.id}`)?.focus(); }
                  }}
                >
                  <Icon aria-hidden="true" className="h-4 w-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {activeTab === "occupancy" && (
            <section id="panel-occupancy" role="tabpanel" aria-labelledby="tab-occupancy" tabIndex={0} className="space-y-5 pb-12">
              <div className="flex flex-wrap items-end justify-between gap-3 pt-1">
                <div>
                  <p className="text-sm font-semibold">Choose a library zone</p>
                  <p className="mt-1 text-xs text-muted-foreground">Seat readings below update with each selection.</p>
                </div>
                <span className="inline-flex items-center gap-2 text-xs text-muted-foreground">
                  <Wifi aria-hidden="true" className="h-4 w-4 text-primary" />
                  Sensor states are simulated
                </span>
              </div>

              <div className="grid gap-3 md:grid-cols-3">
                {libraryZones.map((zone) => {
                  const isSelected = zone.id === zoneId;
                  return (
                    <button
                      key={zone.id}
                      type="button"
                      aria-pressed={isSelected}
                      className={`zone-choice ${isSelected ? "is-selected" : ""}`}
                      onClick={() => selectZone(zone)}
                    >
                      <span className={`zone-choice-icon ${isSelected ? "is-selected" : ""}`}>
                        <MapPin aria-hidden="true" className="h-[18px] w-[18px]" />
                      </span>
                      <span className="min-w-0 flex-1 text-left">
                        <span className="block text-sm font-semibold">{zone.name}</span>
                        <span className="mt-1 block text-xs text-muted-foreground">
                          {zone.floor} · {zone.description}
                        </span>
                      </span>
                      {isSelected && <CheckCircle2 aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />}
                    </button>
                  );
                })}
              </div>

              <div className="grid gap-3 md:grid-cols-3">
                <MetricCard
                  label="Occupied seats"
                  value={`${occupiedSeats}`}
                  detail={`of ${totalCapacity} seats in this zone`}
                  icon={Armchair}
                  tone="warning"
                />
                <MetricCard
                  label="Available seats"
                  value={`${availableSeats}`}
                  detail="Ready for a study session"
                  icon={CheckCircle2}
                  tone="success"
                />
                <MetricCard
                  label="Occupancy"
                  value={`${occupancyPercent}%`}
                  detail={activeScenarioLabel}
                  icon={Activity}
                  tone="primary"
                />
              </div>

              <div className="grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(300px,0.85fr)]">
                <article className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-lg font-semibold">Interactive seat map</h2>
                        <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.1em] text-primary">
                          {currentZone.floor}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {currentZone.name} · {totalCapacity} seats in this simulation
                      </p>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-sm border border-success/30 bg-success/15" />
                        Available
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-sm border border-warning/40 bg-warning/20" />
                        Occupied
                      </span>
                    </div>
                  </div>

                  <div className="seat-map-surface mt-5 rounded-2xl border border-border p-4 sm:p-5">
                    <div className="mb-4 flex items-center justify-between gap-3 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                      <span>Window side</span>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 normal-case tracking-normal">
                        <Clock3 aria-hidden="true" className="h-3.5 w-3.5" />
                        {activeScenarioLabel}
                      </span>
                    </div>
                    <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-6 sm:gap-3" aria-label="Seat map">
                      {seatStatus.map((isOccupied, index) => {
                        const seatLabel = `${String.fromCharCode(65 + Math.floor(index / 6))}${(index % 6) + 1}`;
                        return (
                          <button
                            key={seatLabel}
                            type="button"
                            className="seat-button"
                            data-occupied={isOccupied}
                            aria-label={`Seat ${seatLabel}, ${isOccupied ? "occupied" : "available"}`}
                            aria-pressed={isOccupied}
                            onClick={() => {
                              setSeatStatus((previous) =>
                                previous.map((seat, seatIndex) => (seatIndex === index ? !seat : seat)),
                              );
                              setActiveScenario("custom");
                            }}
                          >
                            <Armchair aria-hidden="true" className="h-4 w-4" />
                            <span className="text-[0.62rem] font-semibold tabular-nums">{seatLabel}</span>
                          </button>
                        );
                      })}
                    </div>
                    <div className="mt-5 flex items-center justify-center">
                      <span className="rounded-full border border-border bg-card px-4 py-1.5 text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                        Central walkway
                      </span>
                    </div>
                    <div className="mt-4 flex items-center justify-between text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                      <span>Rack A</span>
                      <span>Study desks</span>
                      <span>Rack B</span>
                    </div>
                  </div>
                  <p className="mt-3 text-xs text-muted-foreground">
                    Tap any seat to change its simulated reading. No camera or sensor connection is required.
                  </p>
                </article>

                <article className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
                  <div className="flex items-start gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                      <Sparkles aria-hidden="true" className="h-5 w-5" />
                    </span>
                    <div>
                      <h2 className="text-lg font-semibold">Simulation controls</h2>
                      <p className="mt-1 text-sm text-muted-foreground">Try different campus moments.</p>
                    </div>
                  </div>

                  <div className="mt-6">
                    <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">Scenario preset</p>
                    <div className="mt-3 grid gap-2">
                      {scenarioPresets.map((scenario) => (
                        <button
                          key={scenario.id}
                          type="button"
                          aria-pressed={activeScenario === scenario.id}
                          className={`scenario-choice ${activeScenario === scenario.id ? "is-selected" : ""}`}
                          onClick={() => applyScenario(scenario.id)}
                        >
                          <span className="min-w-0 flex-1 text-left">
                            <span className="block text-sm font-semibold">{scenario.label}</span>
                            <span className="mt-0.5 block text-xs text-muted-foreground">{scenario.note}</span>
                          </span>
                          <span className="text-xs font-semibold tabular-nums text-muted-foreground">
                            {Math.round(scenario.occupancyRatio * 100)}%
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 border-t border-border pt-5">
                    <label htmlFor="zone-capacity" className="flex items-center justify-between gap-3 text-sm font-semibold">
                      <span>Total zone capacity</span>
                      <span className="rounded-lg bg-muted px-2.5 py-1 tabular-nums">{totalCapacity}</span>
                    </label>
                    <input
                      id="zone-capacity"
                      aria-label="Total zone capacity"
                      className="mt-4 w-full cursor-pointer accent-primary"
                      type="range"
                      min="12"
                      max="36"
                      step="1"
                      value={totalCapacity}
                      onChange={(event) => {
                        const nextCapacity = Number(event.currentTarget.value);
                        setTotalCapacity(nextCapacity);
                        setSeatStatus(createSeatMap(nextCapacity, occupiedSeats, nextCapacity));
                        setActiveScenario("custom");
                      }}
                    />
                    <div className="mt-1 flex justify-between text-[0.65rem] text-muted-foreground">
                      <span>12 seats</span>
                      <span>36 seats</span>
                    </div>
                  </div>

                  <div className="mt-5 border-t border-border pt-5">
                    <label htmlFor="occupied-seats" className="flex items-center justify-between gap-3 text-sm font-semibold">
                      <span>Occupied seats</span>
                      <span className="rounded-lg bg-warning/10 px-2.5 py-1 tabular-nums text-warning-foreground">
                        {occupiedSeats}
                      </span>
                    </label>
                    <input
                      id="occupied-seats"
                      aria-label="Occupied seats simulation"
                      className="mt-4 w-full cursor-pointer accent-primary"
                      type="range"
                      min="0"
                      max={totalCapacity}
                      step="1"
                      value={occupiedSeats}
                      onChange={(event) => {
                        const nextOccupied = Number(event.currentTarget.value);
                        setSeatStatus(createSeatMap(totalCapacity, nextOccupied, nextOccupied));
                        setActiveScenario("custom");
                      }}
                    />
                    <div className="mt-1 flex justify-between text-[0.65rem] text-muted-foreground">
                      <span>0 occupied</span>
                      <span>{totalCapacity} occupied</span>
                    </div>
                  </div>

                  <div className="mt-6 rounded-xl bg-muted/75 p-3.5">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-medium text-muted-foreground">Current occupancy</span>
                      <span className="text-sm font-semibold tabular-nums">{occupancyPercent}%</span>
                    </div>
                    <div
                      className="mt-3 h-2 overflow-hidden rounded-full bg-border"
                      role="progressbar"
                      aria-label="Zone occupancy"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={occupancyPercent}
                    >
                      <div
                        className={`h-full rounded-full transition-[width] ${occupancyPercent >= 80 ? "bg-warning" : "bg-primary"}`}
                        style={{ width: `${occupancyPercent}%` }}
                      />
                    </div>
                  </div>
                </article>
              </div>

              <article
                className="recommendation-card flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm"
                data-recommendation={recommendation.kind}
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${recommendation.kind === "move" ? "bg-warning/15 text-warning-foreground" : "bg-success/10 text-success"}`}>
                    {recommendation.kind === "move" ? (
                      <CircleAlert aria-hidden="true" className="h-5 w-5" />
                    ) : (
                      <CheckCircle2 aria-hidden="true" className="h-5 w-5" />
                    )}
                  </span>
                  <div>
                    <p className="text-sm font-semibold">
                      {recommendation.kind === "move" ? "A quieter floor may suit you" : "You can stay in this zone"}
                    </p>
                    <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                      {recommendation.kind === "move"
                        ? `${currentZone.name} is ${occupancyPercent}% occupied in this simulation. The quieter estimate is ${recommendation.destination.name}, ${recommendation.destination.floor}.`
                        : `${currentZone.name} has ${availableSeats} seats available in this simulation. Settle in or try another scenario.`}
                    </p>
                    <p className="mt-2 text-[0.68rem] text-muted-foreground">Suggestion uses demonstration occupancy estimates, not live campus sensors.</p>
                  </div>
                </div>
                {recommendation.kind === "move" && (
                  <button
                    type="button"
                    className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                    onClick={() => selectZone(recommendation.destination)}
                  >
                    Try {recommendation.destination.shortName}
                    <ArrowRight aria-hidden="true" className="h-4 w-4" />
                  </button>
                )}
              </article>
            </section>
          )}

          {activeTab === "catalog" && (
            <section id="panel-catalog" role="tabpanel" aria-labelledby="tab-catalog" tabIndex={0} className="space-y-5 pb-12">
              <div className="flex flex-wrap items-end justify-between gap-3 pt-1">
                <div>
                  <p className="text-sm font-semibold">Find your next study resource</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Search in your own words, paste a syllabus, or add a text-based PDF.
                  </p>
                </div>
                <span className="rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground">
                  {libraryCatalog.length} sample titles
                </span>
              </div>

              <form onSubmit={handleSearchSubmit} className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-3 shadow-sm sm:flex-row sm:p-2.5">
                <label className="sr-only" htmlFor="catalog-search">Search the catalog</label>
                <div className="flex min-w-0 flex-1 items-center gap-3 px-2 sm:px-3">
                  <Search aria-hidden="true" className="h-5 w-5 shrink-0 text-muted-foreground" />
                  <input
                    id="catalog-search"
                    className="h-11 min-w-0 flex-1 bg-transparent text-sm outline-hidden placeholder:text-muted-foreground"
                    type="search"
                    value={searchText}
                    onChange={(event) => setSearchText(event.currentTarget.value)}
                    placeholder="Try “NLP books about language models” or “CNN image detection”"
                  />
                </div>
                <button type="submit" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90">
                  <Search aria-hidden="true" className="h-4 w-4" />
                  Search catalog
                </button>
              </form>

              <div className="grid items-start gap-5 xl:grid-cols-[minmax(300px,0.82fr)_minmax(0,1.35fr)]">
                <article className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
                  <div className="flex items-start gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-highlight/50 text-highlight-foreground">
                      <FileText aria-hidden="true" className="h-5 w-5" />
                    </span>
                    <div>
                      <h2 className="text-lg font-semibold">Match a syllabus</h2>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                        Paste topics or start with a sample. Exact shelf locations appear in each match.
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2">
                    {syllabusPresets.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        className="preset-chip"
                        onClick={() => {
                          setSyllabusText(preset.text);
                          setAppliedSearch(preset.text);
                          setResultSource(preset.label);
                          setPdfStatus("");
                        }}
                      >
                        <Sparkles aria-hidden="true" className="h-3.5 w-3.5" />
                        {preset.label}
                      </button>
                    ))}
                  </div>

                  <label htmlFor="syllabus-text" className="mt-5 block text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                    Syllabus topics or course outline
                  </label>
                  <textarea
                    id="syllabus-text"
                    className="mt-2 min-h-40 w-full resize-y rounded-xl border border-input bg-background px-3.5 py-3 text-sm leading-relaxed outline-hidden transition-shadow placeholder:text-muted-foreground focus:border-ring focus:ring-3 focus:ring-ring/20"
                    value={syllabusText}
                    onChange={(event) => setSyllabusText(event.currentTarget.value)}
                    placeholder="Paste topics such as neural networks, image segmentation, linear algebra…"
                  />

                  <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_auto]">
                    <button
                      type="button"
                      disabled={!syllabusText.trim() || isReadingPdf}
                      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
                      onClick={handleSyllabusMatch}
                    >
                      <BookMarked aria-hidden="true" className="h-4 w-4" />
                      Match syllabus to books
                    </button>
                    <label className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted">
                      <Upload aria-hidden="true" className="h-4 w-4" />
                      {isReadingPdf ? "Reading PDF…" : "Add PDF"}
                      <input
                        aria-label="Upload syllabus PDF"
                        className="sr-only"
                        type="file"
                        accept="application/pdf,.pdf"
                        disabled={isReadingPdf}
                        onChange={handlePdfUpload}
                      />
                    </label>
                  </div>
                  <p className="mt-2 text-[0.68rem] leading-relaxed text-muted-foreground">
                    PDF text is extracted in this browser and is not saved. Scanned PDFs need selectable text.
                  </p>
                  {pdfStatus && (
                    <p role="status" className="mt-3 rounded-lg bg-muted px-3 py-2 text-xs leading-relaxed text-muted-foreground">
                      {pdfStatus}
                    </p>
                  )}
                </article>

                <div className="space-y-4">
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-semibold">Recommended books</h2>
                      <p className="mt-1 text-xs text-muted-foreground">{resultSource} · abbreviation-aware topic matching</p>
                    </div>
                    <span className="rounded-full bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary">
                      {bookMatches.length} {bookMatches.length === 1 ? "match" : "matches"}
                    </span>
                  </div>

                  {appliedSearch && extractedTopics.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card px-4 py-3">
                      <span className="mr-1 text-xs font-semibold text-muted-foreground">Topics found</span>
                      {extractedTopics.map((topic) => (
                        <span key={topic} className="rounded-full bg-muted px-2.5 py-1 text-[0.68rem] font-medium text-foreground">{topic}</span>
                      ))}
                    </div>
                  )}

                  {bookMatches.length > 0 ? (
                    <div className="grid gap-3 lg:grid-cols-2">
                      {bookMatches.map(({ book, score }) => {
                        const availability = book.physicalCopiesAvailable === 0 ? "Checked out" : book.physicalCopiesAvailable === 1 ? "Limited copies" : "Available";
                        const availabilityTone = book.physicalCopiesAvailable === 0 ? "status-warning" : book.physicalCopiesAvailable === 1 ? "status-highlight" : "status-success";
                        return (
                          <article key={book.id} className="book-card rounded-2xl border border-border bg-card p-4 shadow-sm">
                            <div className="flex items-start justify-between gap-3">
                              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                                <BookOpen aria-hidden="true" className="h-[18px] w-[18px]" />
                              </span>
                              {appliedSearch && score > 0 ? (
                                <span className="rounded-full bg-success/10 px-2.5 py-1 text-[0.66rem] font-semibold text-success">
                                  {Math.round(score * 100)}% match
                                </span>
                              ) : (
                                <span className="rounded-full bg-muted px-2.5 py-1 text-[0.66rem] font-semibold text-muted-foreground">
                                  {book.courseCode}
                                </span>
                              )}
                            </div>
                            <h3 className="mt-3 text-sm font-semibold leading-snug">{book.title}</h3>
                            <p className="mt-1.5 text-xs text-muted-foreground">{book.author}</p>
                            <div className="mt-3 flex flex-wrap gap-1.5">
                              {book.topics.slice(0, 3).map((topic) => (
                                <span key={topic} className="rounded-md bg-muted px-2 py-1 text-[0.64rem] text-muted-foreground">{topic}</span>
                              ))}
                            </div>
                            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                              <span className="inline-flex items-center gap-1.5 text-xs font-medium">
                                <MapPin aria-hidden="true" className="h-3.5 w-3.5 text-primary" />
                                {book.shelf}
                              </span>
                              <span className={`rounded-full px-2.5 py-1 text-[0.65rem] font-semibold ${availabilityTone}`}>
                                {availability} · {book.physicalCopiesAvailable}/{book.totalCopies}
                              </span>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
                      <Search aria-hidden="true" className="mx-auto h-7 w-7 text-muted-foreground" />
                      <h3 className="mt-3 text-sm font-semibold">No close catalog matches yet</h3>
                      <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-muted-foreground">
                        Try a course abbreviation such as CNN, NLP, ML, CV, or DSA, or add a few syllabus topics.
                      </p>
                    </div>
                  )}
                  <button type="button" onClick={() => {
                    setSuggestion((current) => ({ title: searchText.trim() || appliedSearch.trim(), version: current.version + 1 }));
                    setActiveTab("feedback");
                  }} className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-primary/35 bg-primary/5 px-4 text-sm font-semibold text-primary transition-colors hover:bg-primary/10">Can't find a book? Suggest it</button>
                </div>
              </div>
            </section>
          )}

          <div hidden={activeTab !== "membership"}><MembershipPanel /></div>
          <div hidden={activeTab !== "feedback"}><FeedbackPanel initialTitle={suggestion.title} suggestionVersion={suggestion.version} /></div>

          {activeTab === "architecture" && (
            <section id="panel-architecture" role="tabpanel" aria-labelledby="tab-architecture" tabIndex={0} className="space-y-5 pb-12">
              <div className="flex flex-wrap items-end justify-between gap-3 pt-1">
                <div>
                  <p className="text-sm font-semibold">How the library assistant flows</p>
                  <p className="mt-1 text-xs text-muted-foreground">A clear view of the two demonstration pipelines and their current limits.</p>
                </div>
                <span className="inline-flex items-center gap-2 rounded-full border border-highlight/60 bg-highlight/35 px-3 py-1.5 text-xs font-semibold text-highlight-foreground">
                  <BrainCircuit aria-hidden="true" className="h-4 w-4" />
                  Prototype stack
                </span>
              </div>

              <div className="grid gap-5">
                <PipelineCard
                  number="01"
                  title="Live zone analytics"
                  description="From simulated seat readings to a simple availability recommendation."
                  steps={[
                    { icon: Wifi, label: "Zone sensor data", detail: "Synthetic occupied / available seat states" },
                    { icon: BrainCircuit, label: "Occupancy detection model", detail: "Rule-based demo simulation; no live sensors" },
                    { icon: Activity, label: "Seat availability analytics", detail: "Counts, occupancy percentage, quieter-zone hint" },
                  ]}
                />
                <PipelineCard
                  number="02"
                  title="Syllabus-aware book discovery"
                  description="From pasted or PDF syllabus text to relevant titles and exact shelf numbers."
                  steps={[
                    { icon: FileText, label: "Syllabus topics", detail: "Pasted text or selectable text from a PDF" },
                    { icon: Search, label: "NLP keyword extraction", detail: "Abbreviation expansion + local TF-IDF ranking" },
                    { icon: BookMarked, label: "Catalog matching", detail: "12 sample books with topics and shelf locations" },
                  ]}
                />
              </div>

              <article className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">
                        <LayersIcon />
                      </span>
                      <div>
                        <h2 className="text-lg font-semibold">AI stack &amp; tools declaration</h2>
                        <p className="mt-1 text-xs text-muted-foreground">Transparent about what is and is not connected.</p>
                      </div>
                    </div>
                  </div>
                  <span className="rounded-full bg-success/10 px-3 py-1.5 text-xs font-semibold text-success">2 demo pipelines active</span>
                </div>

                <div className="mt-5 grid gap-3 md:grid-cols-2">
                  <StackRow icon={BrainCircuit} title="Occupancy engine" detail="Deterministic seat-state simulator and threshold-based zone suggestion." tag="SIMULATED" />
                  <StackRow icon={Search} title="Book relevance" detail="Local abbreviation expansion and TF-IDF cosine similarity." tag="IN-BROWSER" />
                  <StackRow icon={LibraryBig} title="Catalog source" detail="12 illustrative AI / ML, CV, NLP, DSA, and mathematics textbooks." tag="SAMPLE DATA" />
                  <StackRow icon={FileText} title="Syllabus extraction" detail="PDF.js reads selectable text locally; uploaded files are not retained." tag="LOCAL ONLY" />
                </div>

                <div className="mt-5 rounded-xl border border-highlight/50 bg-highlight/25 p-4">
                  <p className="text-sm font-semibold text-highlight-foreground">Prototype disclosure</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    No campus sensors, circulation system, trained detection model, or hosted AI service is connected. Occupancy values and catalog records are demonstration data; PDF text stays in this browser session.
                  </p>
                </div>
              </article>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}

function PipelineCard({
  number,
  title,
  description,
  steps,
}: {
  number: string;
  title: string;
  description: string;
  steps: { icon: LucideIcon; label: string; detail: string }[];
}) {
  return (
    <article className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
      <div className="flex items-start gap-3">
        <span className="rounded-lg bg-primary/10 px-2.5 py-1.5 text-xs font-bold tracking-wide text-primary">{number}</span>
        <div>
          <h2 className="text-base font-semibold">{title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        </div>
      </div>
      <div className="pipeline-flow mt-5">
        {steps.map((step, index) => {
          const Icon = step.icon;
          return (
            <Fragment key={step.label}>
              <div className="pipeline-node rounded-xl border border-border bg-background p-4">
                <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary/10 text-primary">
                  <Icon aria-hidden="true" className="h-[18px] w-[18px]" />
                </span>
                <p className="mt-3 text-sm font-semibold leading-snug">{step.label}</p>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{step.detail}</p>
              </div>
              {index < steps.length - 1 && <ArrowRight aria-hidden="true" className="h-5 w-5 text-primary" />}
            </Fragment>
          );
        })}
      </div>
    </article>
  );
}

function StackRow({ icon: Icon, title, detail, tag }: { icon: LucideIcon; title: string; detail: string; tag: string }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-border bg-background p-4">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-muted text-primary">
        <Icon aria-hidden="true" className="h-[18px] w-[18px]" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold">{title}</p>
          <span className="rounded-full bg-muted px-2 py-1 text-[0.6rem] font-bold tracking-[0.08em] text-muted-foreground">{tag}</span>
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{detail}</p>
      </div>
    </div>
  );
}

function LayersIcon() {
  return <Workflow aria-hidden="true" className="h-5 w-5" />;
}

export default LibraryDashboard;