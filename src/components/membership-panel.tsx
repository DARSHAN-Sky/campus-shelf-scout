import { useMemo, useState } from "react";
import { BadgeCheck, Bell, BookOpen, CalendarDays, CreditCard, Mail, MessageSquareText, RefreshCw, Sparkles } from "lucide-react";

import { libraryCatalog } from "@/lib/library-data";

const DAY_MS = 24 * 60 * 60 * 1000;

export function MembershipPanel() {
  const [expiryDate, setExpiryDate] = useState("2027-01-15T23:59:59Z");
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [smsAlerts, setSmsAlerts] = useState(false);
  const [renewed, setRenewed] = useState(false);
  const daysLeft = Math.max(0, Math.ceil((new Date(expiryDate).getTime() - Date.now()) / DAY_MS));
  const formattedExpiry = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(expiryDate));
  const borrowedBooks = useMemo(() => [
    { book: libraryCatalog[0]!, due: "22 Dec 2026", dueLabel: "6 days left" },
    { book: libraryCatalog[5]!, due: "28 Dec 2026", dueLabel: "12 days left" },
    { book: libraryCatalog[9]!, due: "4 Jan 2027", dueLabel: "19 days left" },
  ], []);
  const recommendations = [libraryCatalog[1]!, libraryCatalog[10]!, libraryCatalog[3]!];

  function renewMembership() {
    const nextExpiry = new Date(Date.now() + 365 * DAY_MS);
    setExpiryDate(nextExpiry.toISOString());
    setRenewed(true);
  }

  return (
    <section id="panel-membership" role="tabpanel" aria-labelledby="tab-membership" tabIndex={0} className="space-y-5 pb-12">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div><p className="text-[0.66rem] font-semibold uppercase tracking-[0.15em] text-primary">Student services</p><h2 className="mt-1 text-xl font-semibold tracking-tight">AI Library Membership &amp; Reminders</h2><p className="mt-1 text-sm text-muted-foreground">Your demo card, reading list, due dates, and reminder preferences in one place.</p></div>
        <span className="rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground">Sample member profile</span>
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(300px,0.65fr)]">
        <div className="space-y-5">
          <article className="member-card overflow-hidden rounded-3xl border border-sidebar-border bg-sidebar p-6 text-sidebar-foreground shadow-lg sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <div><p className="text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-sidebar-primary">Rathinam Technical Campus</p><h3 className="mt-2 text-lg font-semibold">Central Library · Student Member</h3></div>
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-sidebar-accent text-sidebar-primary"><CreditCard aria-hidden="true" className="h-5 w-5" /></span>
            </div>
            <div className="mt-8 flex items-end justify-between gap-4">
              <div><p className="text-2xl font-semibold tracking-tight">Darshan</p><p className="mt-1 text-sm text-sidebar-foreground/70">B.Tech · Artificial Intelligence &amp; Machine Learning</p></div>
              <span className="hidden h-12 w-12 rounded-full border-2 border-sidebar-primary/60 bg-sidebar-accent sm:block" aria-hidden="true" />
            </div>
            <div className="mt-7 grid grid-cols-2 gap-4 border-t border-sidebar-border pt-5 text-xs sm:grid-cols-3">
              <div><p className="text-sidebar-foreground/55">Member ID</p><p className="mt-1 font-semibold tracking-wide">RTC-AIML-24118</p></div>
              <div><p className="text-sidebar-foreground/55">Valid through</p><p className="mt-1 font-semibold">{formattedExpiry}</p></div>
              <div className="col-span-2 sm:col-span-1"><p className="text-sidebar-foreground/55">Status</p><p className="mt-1 flex items-center gap-1.5 font-semibold text-sidebar-primary"><BadgeCheck aria-hidden="true" className="h-4 w-4" />Active</p></div>
            </div>
          </article>

          <article className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-warning/15 text-warning-foreground"><CalendarDays aria-hidden="true" className="h-5 w-5" /></span><div><h3 className="text-base font-semibold">Membership expiry</h3><p className="mt-1 text-xs text-muted-foreground">{daysLeft} days remaining · {formattedExpiry}</p></div></div>
              <button type="button" onClick={renewMembership} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"><RefreshCw aria-hidden="true" className="h-4 w-4" />Renew Membership</button>
            </div>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label="Membership year elapsed" aria-valuemin={0} aria-valuemax={365} aria-valuenow={Math.min(365, daysLeft)}><div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${Math.min(100, (daysLeft / 365) * 100)}%` }} /></div>
            {renewed && <p role="status" className="mt-3 rounded-xl bg-success/10 px-3 py-2 text-xs font-medium text-success">Membership renewed for one year. This is a simulation; no payment was collected.</p>}
          </article>

          <article className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
            <div className="flex items-center justify-between gap-3"><div><h3 className="text-base font-semibold">Active borrowed books</h3><p className="mt-1 text-xs text-muted-foreground">3 current loans · demo circulation data</p></div><BookOpen aria-hidden="true" className="h-5 w-5 text-primary" /></div>
            <div className="mt-4 grid gap-3">
              {borrowedBooks.map(({ book, due, dueLabel }) => <div key={book.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background p-4"><div><p className="text-sm font-semibold">{book.title}</p><p className="mt-1 text-xs text-muted-foreground">{book.shelf} · Due {due}</p></div><span className="rounded-full bg-warning/15 px-2.5 py-1 text-[0.68rem] font-semibold text-warning-foreground">{dueLabel}</span></div>)}
            </div>
          </article>
        </div>

        <div className="space-y-5">
          <article className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary"><Bell aria-hidden="true" className="h-5 w-5" /></span><div><h3 className="text-base font-semibold">Reminders</h3><p className="mt-1 text-xs text-muted-foreground">Due-date and expiry alerts</p></div></div>
            <div className="mt-5 grid gap-3">
              <ReminderToggle icon={Mail} label="Email alerts" detail="3 days before a due date" checked={emailAlerts} onChange={setEmailAlerts} />
              <ReminderToggle icon={MessageSquareText} label="SMS alerts" detail="On the morning of a due date" checked={smsAlerts} onChange={setSmsAlerts} />
            </div>
            <p className="mt-4 rounded-xl bg-muted/70 p-3 text-[0.68rem] leading-relaxed text-muted-foreground">Preferences are interactive demo settings only. No email or SMS messages are sent.</p>
          </article>

          <article className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-highlight/40 text-highlight-foreground"><Sparkles aria-hidden="true" className="h-5 w-5" /></span><div><h3 className="text-base font-semibold">AI reading recommendations</h3><p className="mt-1 text-xs text-muted-foreground">Based on your AI &amp; ML loans</p></div></div>
            <div className="mt-4 grid gap-3">
              {recommendations.map((book) => <div key={book.id} className="rounded-xl border border-border bg-background p-3.5"><p className="text-sm font-semibold leading-snug">{book.title}</p><p className="mt-1 text-xs text-muted-foreground">{book.courseCode} · {book.shelf}</p><div className="mt-2 flex flex-wrap gap-1.5">{book.topics.slice(0, 2).map((topic) => <span key={topic} className="rounded-md bg-muted px-2 py-1 text-[0.62rem] text-muted-foreground">{topic}</span>)}</div></div>)}
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

function ReminderToggle({ icon: Icon, label, detail, checked, onChange }: { icon: typeof Mail; label: string; detail: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-border bg-background p-3.5">
      <Icon aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />
      <div className="min-w-0 flex-1"><p className="text-sm font-semibold">{label}</p><p className="mt-0.5 text-[0.68rem] text-muted-foreground">{detail}</p></div>
      <button type="button" role="switch" aria-label={label} aria-checked={checked} onClick={() => onChange(!checked)} className={`settings-switch ${checked ? "is-on" : ""}`}><span className="settings-switch-thumb" /></button>
    </div>
  );
}
