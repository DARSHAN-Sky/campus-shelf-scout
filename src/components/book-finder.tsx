import { useEffect, useMemo, useState, type ChangeEvent } from "react";
import {
  BookMarked,
  BookOpen,
  BookPlus,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  Globe2,
  LoaderCircle,
  MapPin,
  RotateCcw,
  Search,
  Sparkles,
  Upload,
} from "lucide-react";

import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { libraryCatalog, syllabusPresets } from "@/lib/library-data";
import { extractSyllabusTopics, rankBooks, shouldShowEbookFallback, simulatePhysicalCheckout } from "@/lib/library-logic";

interface OpenLibraryDocument {
  key?: string;
  title?: string;
  author_name?: string[];
  ia?: string[];
  ebook_access?: string;
}

export function BookFinder({ onSuggestBook }: { onSuggestBook: (query: string) => void }) {
  const [searchText, setSearchText] = useState("");
  const [syllabusText, setSyllabusText] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [resultSource, setResultSource] = useState("Full catalog");
  const [pdfStatus, setPdfStatus] = useState("");
  const [isReadingPdf, setIsReadingPdf] = useState(false);
  const [inventory, setInventory] = useState<Record<string, number>>(() => Object.fromEntries(libraryCatalog.map((book) => [book.id, book.physicalCopiesAvailable])));
  const [globalOpenSearch, setGlobalOpenSearch] = useState(false);
  const [openResults, setOpenResults] = useState<OpenLibraryDocument[]>([]);
  const [openSearchStatus, setOpenSearchStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");

  const bookMatches = useMemo(() => {
    if (!appliedSearch.trim()) return libraryCatalog.map((book) => ({ book, score: 0 }));
    return rankBooks(appliedSearch).filter((match) => match.score > 0.015);
  }, [appliedSearch]);
  const extractedTopics = useMemo(() => extractSyllabusTopics(appliedSearch), [appliedSearch]);

  useEffect(() => {
    const query = appliedSearch.trim().slice(0, 200);
    if (!globalOpenSearch || !query || bookMatches.length > 0) {
      setOpenResults([]);
      setOpenSearchStatus("idle");
      return;
    }
    const controller = new AbortController();
    setOpenSearchStatus("loading");
    setOpenResults([]);
    fetch(`https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&fields=key,title,author_name,ia,ebook_access`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Open Library search unavailable");
        return response.json() as Promise<{ docs?: OpenLibraryDocument[] }>;
      })
      .then((data) => {
        const readable = (data.docs ?? []).filter((doc) => doc.title && doc.ia?.[0] && (doc.ebook_access === "public" || doc.ebook_access === "borrowable"));
        setOpenResults(readable.slice(0, 6));
        setOpenSearchStatus("ready");
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setOpenSearchStatus("error");
      });
    return () => controller.abort();
  }, [appliedSearch, bookMatches.length, globalOpenSearch]);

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

  function checkout(bookId: string) {
    setInventory((current) => ({ ...current, [bookId]: simulatePhysicalCheckout(current[bookId] ?? 0) }));
  }

  function returnCopy(bookId: string, totalCopies: number) {
    setInventory((current) => ({ ...current, [bookId]: Math.min(totalCopies, (current[bookId] ?? 0) + 1) }));
  }

  return (
    <section id="panel-catalog" role="tabpanel" aria-labelledby="tab-catalog" tabIndex={0} className="space-y-5 pb-12">
      <div className="flex flex-wrap items-end justify-between gap-3 pt-1">
        <div><p className="text-sm font-semibold">Find your next study resource</p><p className="mt-1 text-xs text-muted-foreground">Search naturally, match a syllabus, or switch to an eBook when shelves are empty.</p></div>
        <span className="rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground">{libraryCatalog.length} sample titles</span>
      </div>

      <form onSubmit={handleSearchSubmit} className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-3 shadow-sm sm:flex-row sm:p-2.5">
        <label className="sr-only" htmlFor="catalog-search">Search the catalog</label>
        <div className="flex min-w-0 flex-1 items-center gap-3 px-2 sm:px-3"><Search aria-hidden="true" className="h-5 w-5 shrink-0 text-muted-foreground" /><input id="catalog-search" className="h-11 min-w-0 flex-1 bg-transparent text-sm outline-hidden placeholder:text-muted-foreground" type="search" maxLength={200} value={searchText} onChange={(event) => setSearchText(event.currentTarget.value)} placeholder="Try “NLP books about language models” or “CNN image detection”" /></div>
        <button type="submit" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"><Search aria-hidden="true" className="h-4 w-4" />Search catalog</button>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card px-4 py-3 shadow-sm">
        <div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-xl bg-primary/10 text-primary"><Globe2 aria-hidden="true" className="h-4 w-4" /></span><div><p className="text-sm font-semibold">Search Global Open eBooks</p><p className="mt-0.5 text-[0.68rem] text-muted-foreground">Automatically searches Open Library when no campus title matches.</p></div></div>
        <button type="button" role="switch" aria-label="Search Global Open eBooks" aria-checked={globalOpenSearch} onClick={() => setGlobalOpenSearch((current) => !current)} className={`settings-switch ${globalOpenSearch ? "is-on" : ""}`}><span className="settings-switch-thumb" /></button>
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(300px,0.72fr)_minmax(0,1.28fr)]">
        <article className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
          <div className="flex items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-highlight/50 text-highlight-foreground"><FileText aria-hidden="true" className="h-5 w-5" /></span><div><h2 className="text-lg font-semibold">Match a syllabus</h2><p className="mt-1 text-sm leading-relaxed text-muted-foreground">Paste topics or start with a sample. Exact shelf locations appear in each match.</p></div></div>
          <div className="mt-5 flex flex-wrap gap-2">{syllabusPresets.map((preset) => <button key={preset.label} type="button" className="preset-chip" onClick={() => { setSyllabusText(preset.text); setAppliedSearch(preset.text); setResultSource(preset.label); setPdfStatus(""); }}><Sparkles aria-hidden="true" className="h-3.5 w-3.5" />{preset.label}</button>)}</div>
          <label htmlFor="syllabus-text" className="mt-5 block text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">Syllabus topics or course outline</label>
          <textarea id="syllabus-text" className="mt-2 min-h-40 w-full resize-y rounded-xl border border-input bg-background px-3.5 py-3 text-sm leading-relaxed outline-hidden transition-shadow placeholder:text-muted-foreground focus:border-ring focus:ring-3 focus:ring-ring/20" maxLength={8000} value={syllabusText} onChange={(event) => setSyllabusText(event.currentTarget.value)} placeholder="Paste topics such as neural networks, image segmentation, linear algebra…" />
          <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_auto]">
            <button type="button" disabled={!syllabusText.trim() || isReadingPdf} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50" onClick={handleSyllabusMatch}><BookMarked aria-hidden="true" className="h-4 w-4" />Match syllabus to books</button>
            <label className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted"><Upload aria-hidden="true" className="h-4 w-4" />{isReadingPdf ? "Reading PDF…" : "Add PDF"}<input aria-label="Upload syllabus PDF" className="sr-only" type="file" accept="application/pdf,.pdf" disabled={isReadingPdf} onChange={handlePdfUpload} /></label>
          </div>
          <p className="mt-2 text-[0.68rem] leading-relaxed text-muted-foreground">PDF text is extracted in this browser and is not saved. Scanned PDFs need selectable text.</p>
          {pdfStatus && <p role="status" className="mt-3 rounded-lg bg-muted px-3 py-2 text-xs leading-relaxed text-muted-foreground">{pdfStatus}</p>}
        </article>

        <div className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-lg font-semibold">Recommended books</h2><p className="mt-1 text-xs text-muted-foreground">{resultSource} · physical + digital availability</p></div><span className="rounded-full bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary">{bookMatches.length} {bookMatches.length === 1 ? "match" : "matches"}</span></div>
          {appliedSearch && extractedTopics.length > 0 && <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card px-4 py-3"><span className="mr-1 text-xs font-semibold text-muted-foreground">Topics found</span>{extractedTopics.map((topic) => <span key={topic} className="rounded-full bg-muted px-2.5 py-1 text-[0.68rem] font-medium text-foreground">{topic}</span>)}</div>}

          {bookMatches.length > 0 ? (
            <div className="grid items-start gap-4 lg:grid-cols-2">
              {bookMatches.map(({ book, score }) => {
                const physicalCopies = inventory[book.id] ?? book.physicalCopiesAvailable;
                const showFallback = shouldShowEbookFallback(physicalCopies, book.ebookAvailable);
                return (
                  <article key={book.id} className="book-card rounded-2xl border border-border bg-card p-4 shadow-sm">
                    <div className="flex items-start justify-between gap-3"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><BookOpen aria-hidden="true" className="h-[18px] w-[18px]" /></span>{appliedSearch && score > 0 ? <span className="rounded-full bg-success/10 px-2.5 py-1 text-[0.66rem] font-semibold text-success">{Math.round(score * 100)}% match</span> : <span className="rounded-full bg-muted px-2.5 py-1 text-[0.66rem] font-semibold text-muted-foreground">{book.courseCode}</span>}</div>
                    <h3 className="mt-3 text-sm font-semibold leading-snug">{book.title}</h3><p className="mt-1.5 text-xs text-muted-foreground">{book.author}</p>
                    <div className="mt-3 flex flex-wrap gap-1.5">{book.topics.slice(0, 3).map((topic) => <span key={topic} className="rounded-md bg-muted px-2 py-1 text-[0.64rem] text-muted-foreground">{topic}</span>)}</div>
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3"><span className="inline-flex items-center gap-1.5 text-xs font-medium"><MapPin aria-hidden="true" className="h-3.5 w-3.5 text-primary" />{book.shelf}</span><span className="text-xs font-semibold tabular-nums text-muted-foreground">{physicalCopies} of {book.totalCopies} physical available</span></div>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      {physicalCopies === 0 ? <span className="rounded-full bg-warning/15 px-2.5 py-1 text-[0.65rem] font-semibold text-warning-foreground">Checked Out (Returns in 3 days)</span> : <span className="rounded-full bg-success/10 px-2.5 py-1 text-[0.65rem] font-semibold text-success">Physical copy available</span>}
                      {physicalCopies > 0 ? <button type="button" onClick={() => checkout(book.id)} className="inline-flex min-h-8 items-center rounded-lg border border-border bg-background px-2.5 text-[0.68rem] font-semibold text-foreground transition-colors hover:bg-muted">Simulate Checkout</button> : <button type="button" onClick={() => returnCopy(book.id, book.totalCopies)} className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-[0.68rem] font-semibold text-foreground transition-colors hover:bg-muted"><RotateCcw aria-hidden="true" className="h-3 w-3" />Return 1 copy</button>}
                    </div>
                    {showFallback && (
                      <div className="ebook-fallback mt-4 rounded-xl border border-success/30 bg-success/10 p-3.5">
                        <div className="flex items-start gap-2.5"><CheckCircle2 aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-success" /><div><p className="text-xs font-bold text-success">Instant eBook Fallback Available</p><p className="mt-1 text-[0.68rem] leading-relaxed text-muted-foreground">{book.ebookFormat} · {book.ebookSize} · no physical wait</p></div></div>
                        <div className="mt-3 grid grid-cols-2 gap-2"><a href={book.ebookDownloadUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg bg-success px-2 text-[0.68rem] font-bold text-success-foreground transition-colors hover:bg-success/90">Download {book.ebookFormat}<Download aria-hidden="true" className="h-3.5 w-3.5" /></a><a href={book.ebookPreviewUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-success/30 bg-card px-2 text-[0.68rem] font-bold text-success transition-colors hover:bg-success/5">Read Online<ExternalLink aria-hidden="true" className="h-3.5 w-3.5" /></a></div>
                        <p className="mt-2 text-[0.6rem] leading-relaxed text-muted-foreground">Demo eBook record; links check this title's real availability on Open Library.</p>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-10 text-center"><Search aria-hidden="true" className="mx-auto h-7 w-7 text-muted-foreground" /><h3 className="mt-3 text-sm font-semibold">No close campus catalog matches</h3><p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-muted-foreground">Try a different topic, enable global open eBooks, or suggest this title for purchase below.</p></div>
          )}

          {globalOpenSearch && appliedSearch && bookMatches.length === 0 && (
            <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
              <div className="flex items-center gap-3"><Globe2 aria-hidden="true" className="h-5 w-5 text-primary" /><div><h3 className="text-sm font-semibold">Open Library editions</h3><p className="mt-1 text-xs text-muted-foreground">Real readable editions from Open Library for “{appliedSearch.slice(0, 80)}”.</p></div></div>
              {openSearchStatus === "loading" && <p role="status" className="mt-5 flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground"><LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />Searching open editions…</p>}
              {openSearchStatus === "error" && <p role="alert" className="mt-4 rounded-xl bg-destructive/10 p-3 text-xs text-destructive">Open Library could not be reached. Check your connection and search again.</p>}
              {openSearchStatus === "ready" && openResults.length === 0 && <p className="mt-4 rounded-xl bg-muted p-3 text-xs text-muted-foreground">No free readable editions were returned for this search.</p>}
              <div className="mt-4 grid gap-3 sm:grid-cols-2">{openResults.map((doc) => {
                const archiveId = doc.ia?.[0] ?? "";
                return <a key={doc.key ?? archiveId} href={`https://archive.org/details/${encodeURIComponent(archiveId)}`} target="_blank" rel="noreferrer" className="rounded-xl border border-border bg-background p-4 transition-colors hover:border-primary/40"><div className="flex items-start justify-between gap-2"><BookOpen aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" /><span className="rounded-full bg-success/10 px-2 py-1 text-[0.6rem] font-semibold text-success">{doc.ebook_access === "public" ? "Free to read" : "Borrow online"}</span></div><p className="mt-2 text-sm font-semibold leading-snug">{doc.title}</p><p className="mt-1 text-xs text-muted-foreground">{doc.author_name?.join(", ") || "Author not listed"}</p><span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-primary">Open readable edition<ExternalLink aria-hidden="true" className="h-3 w-3" /></span></a>;
              })}</div>
            </div>
          )}

          <button type="button" onClick={() => onSuggestBook(appliedSearch)} className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-primary/35 bg-primary/5 px-4 text-sm font-semibold text-primary transition-colors hover:bg-primary/10"><BookPlus aria-hidden="true" className="h-4 w-4" />Can't find a book? Suggest it for purchase</button>
        </div>
      </div>
    </section>
  );
}
