import { useState } from "react";
import { ArrowUp, BookPlus, CheckCircle2, MessageSquarePlus, PackageCheck, ThumbsUp } from "lucide-react";
import { z } from "zod";

import { initialBookRequests, type BookRequest } from "@/lib/academic-data";
import { sortBookRequests } from "@/lib/library-logic";

const requestSchema = z.object({
  title: z.string().trim().min(2, "Enter a book title.").max(160),
  author: z.string().trim().min(2, "Enter the author name.").max(120),
  subject: z.string().trim().min(2, "Enter a subject or semester.").max(120),
  requestType: z.enum(["New Book Purchase", "Extra Physical Copies", "Library Feedback"]),
  reason: z.string().trim().min(10, "Add a short reason of at least 10 characters.").max(800),
});

const inputClassName = "mt-2 h-11 w-full rounded-xl border border-input bg-background px-3 text-sm outline-hidden placeholder:text-muted-foreground focus:border-ring focus:ring-3 focus:ring-ring/20";

export function FeedbackPanel({ initialTitle = "" }: { initialTitle?: string }) {
  const [requests, setRequests] = useState<BookRequest[]>(initialBookRequests);
  const [votedIds, setVotedIds] = useState<Set<string>>(new Set());
  const [title, setTitle] = useState(initialTitle);
  const [author, setAuthor] = useState("");
  const [subject, setSubject] = useState("Machine Learning · Semester 6");
  const [requestType, setRequestType] = useState<BookRequest["requestType"]>("New Book Purchase");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function submitRequest(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = requestSchema.safeParse({ title, author, subject, requestType, reason });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please check the form.");
      setSubmitted(false);
      return;
    }
    const newRequest: BookRequest = {
      id: `request-${Date.now()}`,
      ...parsed.data,
      votes: 1,
      status: "Pending Review",
    };
    setRequests((current) => [newRequest, ...current]);
    setVotedIds((current) => new Set(current).add(newRequest.id));
    setTitle(""); setAuthor(""); setReason(""); setError(""); setSubmitted(true);
  }

  function toggleVote(id: string) {
    const alreadyVoted = votedIds.has(id);
    setRequests((current) => current.map((request) => request.id === id ? { ...request, votes: Math.max(0, request.votes + (alreadyVoted ? -1 : 1)) } : request));
    setVotedIds((current) => {
      const next = new Set(current);
      if (alreadyVoted) next.delete(id); else next.add(id);
      return next;
    });
  }

  return (
    <section id="panel-feedback" role="tabpanel" aria-labelledby="tab-feedback" tabIndex={0} className="space-y-5 pb-12">
      <div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-[0.66rem] font-semibold uppercase tracking-[0.15em] text-primary">Student voice</p><h2 className="mt-1 text-xl font-semibold tracking-tight">Feedback &amp; Book Requests</h2><p className="mt-1 text-sm text-muted-foreground">Suggest a useful title, then support requests from other students.</p></div><span className="rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground">Demo board · this session only</span></div>
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(300px,0.72fr)_minmax(0,1.28fr)]">
        <form onSubmit={submitRequest} className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
          <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary"><BookPlus aria-hidden="true" className="h-5 w-5" /></span><div><h3 className="text-base font-semibold">Suggest a book</h3><p className="mt-1 text-xs text-muted-foreground">Tell the library what would help your studies.</p></div></div>
          <div className="mt-5 grid gap-4">
            <label className="text-xs font-semibold text-foreground">Book Title<input aria-label="Request book title" className={inputClassName} maxLength={160} value={title} onChange={(event) => { setTitle(event.currentTarget.value); setSubmitted(false); }} placeholder="e.g. Designing Machine Learning Systems" /></label>
            <label className="text-xs font-semibold text-foreground">Author<input aria-label="Request author" className={inputClassName} maxLength={120} value={author} onChange={(event) => setAuthor(event.currentTarget.value)} placeholder="Author or editor" /></label>
            <label className="text-xs font-semibold text-foreground">Subject / Semester<input aria-label="Request subject and semester" className={inputClassName} maxLength={120} value={subject} onChange={(event) => setSubject(event.currentTarget.value)} placeholder="e.g. Deep Learning · Semester 6" /></label>
            <label className="text-xs font-semibold text-foreground">Request Type<select aria-label="Request type" className={inputClassName} value={requestType} onChange={(event) => setRequestType(event.currentTarget.value as BookRequest["requestType"])}><option>New Book Purchase</option><option>Extra Physical Copies</option><option>Library Feedback</option></select></label>
            <label className="text-xs font-semibold text-foreground">Reason / Syllabus Note<textarea aria-label="Request reason" className="mt-2 min-h-32 w-full resize-y rounded-xl border border-input bg-background px-3 py-3 text-sm leading-relaxed outline-hidden placeholder:text-muted-foreground focus:border-ring focus:ring-3 focus:ring-ring/20" maxLength={800} value={reason} onChange={(event) => setReason(event.currentTarget.value)} placeholder="Which unit, project, or learning need will this support?" /></label>
          </div>
          {error && <p role="alert" className="mt-3 rounded-xl bg-destructive/10 px-3 py-2.5 text-xs text-destructive">{error}</p>}
          {submitted && <p role="status" className="mt-3 flex items-center gap-2 rounded-xl bg-success/10 px-3 py-2.5 text-xs font-medium text-success"><CheckCircle2 aria-hidden="true" className="h-4 w-4" />Added to the student request board.</p>}
          <button type="submit" className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"><MessageSquarePlus aria-hidden="true" className="h-4 w-4" />Submit Request</button>
        </form>

        <article className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4"><div><h3 className="text-base font-semibold">Live Student Request Board</h3><p className="mt-1 text-xs text-muted-foreground">Most-upvoted requests move to the top automatically.</p></div><span className="rounded-full bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary">{requests.length} requests</span></div>
          <div className="mt-4 grid gap-3">
            {sortBookRequests(requests).map((request, index) => {
              const voted = votedIds.has(request.id);
              const status = request.status === "Ordered" ? "Ordered" : request.votes >= 30 ? "High Demand" : request.status === "High Demand" && request.votes < 30 ? "Pending Review" : request.status;
              return (
                <div key={request.id} className="rounded-xl border border-border bg-background p-4">
                  <div className="flex items-start gap-3">
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-muted text-xs font-bold text-muted-foreground">{index + 1}</span>
                    <div className="min-w-0 flex-1"><div className="flex flex-wrap items-start justify-between gap-2"><div><h4 className="text-sm font-semibold leading-snug">{request.title}</h4><p className="mt-1 text-xs text-muted-foreground">{request.author}</p></div><RequestStatus status={status} /></div><p className="mt-3 text-xs leading-relaxed text-muted-foreground">{request.reason}</p><div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3"><span className="text-[0.68rem] font-medium text-muted-foreground">{request.subject} · {request.requestType}</span><button type="button" aria-pressed={voted} aria-label={`${voted ? "Remove upvote from" : "Upvote"} ${request.title}`} onClick={() => toggleVote(request.id)} className={`inline-flex min-h-9 items-center gap-2 rounded-lg border px-3 text-xs font-semibold transition-colors ${voted ? "border-primary/30 bg-primary/10 text-primary" : "border-border bg-card text-foreground hover:bg-muted"}`}><ThumbsUp aria-hidden="true" className="h-3.5 w-3.5" />{voted ? "Upvoted" : "Upvote"}<span className="tabular-nums">{request.votes}</span><ArrowUp aria-hidden="true" className="h-3 w-3" /></button></div></div>
                  </div>
                </div>
              );
            })}
          </div>
        </article>
      </div>
    </section>
  );
}

function RequestStatus({ status }: { status: BookRequest["status"] }) {
  const className = status === "Ordered" ? "bg-success/10 text-success" : status === "High Demand" ? "bg-warning/15 text-warning-foreground" : "bg-muted text-muted-foreground";
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[0.62rem] font-bold ${className}`}>{status === "Ordered" && <PackageCheck aria-hidden="true" className="h-3 w-3" />}{status}</span>;
}
