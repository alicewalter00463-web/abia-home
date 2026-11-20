import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowUpRight, Bell, Building2, CalendarDays, CheckCircle2, Clock3,
  FileCheck2, Flag, LayoutDashboard, MapPin, Menu, MessageSquare, Search,
  Settings, ShieldCheck, Tags, Users, X,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin preview | AbiaHome" },
      { name: "description", content: "AbiaHome administration dashboard preview." },
    ],
  }),
  component: AdminDashboard,
});

type Status = "Pending review" | "Approved" | "Rejected";
type DemoListing = {
  id: string;
  title: string;
  category: string;
  location: string;
  price: string;
  submitted: string;
  status: Status;
  owner: string;
  details: string;
};

const demoListings: DemoListing[] = [
  {
    id: "AH-DEMO-001",
    title: "Modern 2-bedroom apartment",
    category: "Houses for rent",
    location: "Ehimiri, Umuahia",
    price: "₦1,200,000 / year",
    submitted: "20 Nov 2026",
    status: "Pending review",
    owner: "Demo landlord account",
    details: "2 bedrooms · 2 bathrooms · Demo listing",
  },
  {
    id: "AH-DEMO-002",
    title: "Shop space on a busy street",
    category: "Commercial rentals",
    location: "World Bank, Umuahia",
    price: "₦450,000 / year",
    submitted: "19 Nov 2026",
    status: "Pending review",
    owner: "Demo agent account",
    details: "Commercial space · Demo listing",
  },
  {
    id: "AH-DEMO-003",
    title: "Family home with a spacious compound",
    category: "Houses for sale",
    location: "Umuahia North",
    price: "₦48,000,000",
    submitted: "18 Nov 2026",
    status: "Approved",
    owner: "Demo seller account",
    details: "3 bedrooms · Demo listing",
  },
  {
    id: "AH-DEMO-004",
    title: "Residential plot",
    category: "Land for sale",
    location: "Aba, Abia State",
    price: "₦8,500,000",
    submitted: "17 Nov 2026",
    status: "Rejected",
    owner: "Demo seller account",
    details: "Land listing · Demo listing",
  },
];

const navigation = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "Listings", icon: Building2 },
  { label: "Users", icon: Users },
  { label: "Verification requests", icon: ShieldCheck },
  { label: "Enquiries", icon: MessageSquare },
  { label: "Reports", icon: Flag },
  { label: "Categories", icon: Tags },
  { label: "Settings", icon: Settings },
];

const stats = [
  { label: "Total listings", value: "24", note: "Demo data", icon: Building2 },
  { label: "Pending review", value: "08", note: "Demo data", icon: Clock3, accent: true },
  { label: "Approved listings", value: "12", note: "Demo data", icon: CheckCircle2 },
  { label: "Registered users", value: "36", note: "Demo data", icon: Users },
  { label: "Open reports", value: "03", note: "Demo data", icon: Flag },
];

type PreviewPanelData = {
  description: string;
  columns: string[];
  rows: string[][];
};

const previewPanels: Record<string, PreviewPanelData> = {
  Users: {
    description: "Sample accounts only. Identity and account controls are not connected.",
    columns: ["Account", "Role", "Location", "Account status", "Joined"],
    rows: [
      ["Demo landlord 01", "Landlord", "Umuahia", "Awaiting verification", "18 Nov 2026"],
      ["Demo agent 02", "Agent", "Umuahia", "Awaiting verification", "17 Nov 2026"],
      ["Demo seeker 03", "Seeker", "Aba", "Active sample", "16 Nov 2026"],
      ["Demo seller 04", "Seller", "Umuahia", "Awaiting verification", "15 Nov 2026"],
    ],
  },
  "Verification requests": {
    description: "Illustrative review queue. No identity documents are stored or reviewed here.",
    columns: ["Request", "Applicant", "Verification type", "Submitted", "Status"],
    rows: [
      ["VR-DEMO-001", "Demo landlord 01", "Identity + property authority", "20 Nov 2026", "Pending sample"],
      ["VR-DEMO-002", "Demo agent 02", "Agent identity / credentials", "19 Nov 2026", "Pending sample"],
      ["VR-DEMO-003", "Demo seller 04", "Land ownership documents", "18 Nov 2026", "Needs information"],
    ],
  },
  Enquiries: {
    description: "Sample seeker enquiries. Messages and contact details are fictional.",
    columns: ["Enquiry", "Property", "Seeker", "Received", "Status"],
    rows: [
      ["ENQ-DEMO-001", "Modern 2-bedroom apartment", "Demo seeker 03", "20 Nov 2026", "New sample"],
      ["ENQ-DEMO-002", "Shop space on a busy street", "Demo seeker 05", "19 Nov 2026", "Responded sample"],
      ["ENQ-DEMO-003", "Family home with spacious compound", "Demo seeker 06", "18 Nov 2026", "Closed sample"],
    ],
  },
  Reports: {
    description: "Example reports for planning moderation workflows. No real reports are connected.",
    columns: ["Report", "Reason", "Reported by", "Received", "Status"],
    rows: [
      ["REP-DEMO-001", "Suspected duplicate listing", "Demo seeker 03", "20 Nov 2026", "Open sample"],
      ["REP-DEMO-002", "Incorrect property photos", "Demo seeker 05", "19 Nov 2026", "Under review sample"],
      ["REP-DEMO-003", "Unresponsive contact", "Demo seeker 06", "17 Nov 2026", "Resolved sample"],
    ],
  },
  Categories: {
    description: "Proposed marketplace categories. Changes here are previews and do not alter the live website.",
    columns: ["Category", "Example inventory", "Availability", "Notes"],
    rows: [
      ["Houses for rent", "Apartments and houses", "Enabled in preview", "Initial Umuahia focus"],
      ["Commercial rentals", "Shops and offices", "Enabled in preview", "Business premises"],
      ["Houses for sale", "Residential properties", "Enabled in preview", "Sale listings"],
      ["Land for sale", "Residential and other plots", "Enabled in preview", "Ownership checks required"],
    ],
  },
  Settings: {
    description: "Planned platform settings. These values are examples, not active configuration.",
    columns: ["Setting", "Preview value", "Status", "Purpose"],
    rows: [
      ["Primary launch city", "Umuahia", "Planned", "Start with the first launch market"],
      ["Expansion city", "Aba", "Planned", "Keep hidden until launch readiness"],
      ["Listing review", "Manual admin review", "Planned", "New submissions require review"],
      ["Enquiry access", "Sign-in required", "Planned", "Reduce anonymous spam"],
      ["Property photos", "Private storage", "Planned", "Protect unpublished listing images"],
    ],
  },
};

function PreviewSection({ title, description, columns, rows }: { title: string; description: string; columns: string[]; rows: string[][] }) {
  const [search, setSearch] = useState("");
  const visibleRows = useMemo(
    () => rows.filter((row) => row.join(" ").toLowerCase().includes(search.toLowerCase())),
    [rows, search],
  );

  return (
    <Card className="overflow-hidden rounded-2xl border-[#e9e5dc] bg-white shadow-[0_3px_16px_rgba(41,45,41,0.04)]">
      <div className="border-b border-[#eeeae2] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><h3 className="font-display text-xl font-semibold">{title}</h3><p className="mt-1 text-xs text-[#858b83]">{description}</p></div>
          <Badge variant="outline" className="rounded-full border-[#eadfc9] bg-[#fbf5e8] text-[#80683b]">Sample records</Badge>
        </div>
      </div>
      <div className="space-y-3 p-5">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#92988f]" />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={`Search ${title.toLowerCase()}...`} aria-label={`Search ${title.toLowerCase()}`} className="h-11 w-full rounded-xl border border-[#e7e4dc] bg-[#fcfbf8] pl-9 pr-3 text-sm outline-none transition focus:border-[#174c3a] focus:ring-2 focus:ring-[#174c3a]/10" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead><tr className="border-b border-[#eeeae2] text-[10px] font-bold uppercase tracking-[0.12em] text-[#939990]">{columns.map((column) => <th key={column} className="px-3 py-3 first:pl-0">{column}</th>)}</tr></thead>
            <tbody>
              {visibleRows.map((row, index) => <tr key={row[0] ?? index} className="border-b border-[#f0eee8] last:border-0 hover:bg-[#f8f8f3]">{row.map((cell, cellIndex) => <td key={`${row[0]}-${cellIndex}`} className="px-3 py-4 text-xs text-[#687168] first:pl-0">{cell}</td>)}</tr>)}
              {visibleRows.length === 0 && <tr><td colSpan={columns.length} className="py-12 text-center text-sm text-[#899087]">No sample records match that search.</td></tr>}
            </tbody>
          </table>
        </div>
        <p className="text-[11px] text-[#969b93]">Showing {visibleRows.length} of {rows.length} sample records.</p>
      </div>
    </Card>
  );
}

function StatusBadge({ status }: { status: Status }) {
  const styles: Record<Status, string> = {
    "Pending review": "border-amber-200 bg-amber-50 text-amber-800",
    Approved: "border-emerald-200 bg-emerald-50 text-emerald-800",
    Rejected: "border-rose-200 bg-rose-50 text-rose-800",
  };
  return <Badge variant="outline" className={cn("rounded-full px-2.5 py-1 font-semibold", styles[status])}>{status}</Badge>;
}

function AdminDashboard() {
  const [activeSection, setActiveSection] = useState("Overview");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const [categoryFilter, setCategoryFilter] = useState("All categories");
  const [selectedId, setSelectedId] = useState(demoListings[0]!.id);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const filteredListings = useMemo(() => demoListings.filter((listing) => {
    const matchesQuery = `${listing.title} ${listing.location} ${listing.id}`.toLowerCase().includes(query.toLowerCase());
    const matchesStatus = statusFilter === "All statuses" || listing.status === statusFilter;
    const matchesCategory = categoryFilter === "All categories" || listing.category === categoryFilter;
    return matchesQuery && matchesStatus && matchesCategory;
  }), [query, statusFilter, categoryFilter]);
  const selectedListing = demoListings.find((listing) => listing.id === selectedId) ?? demoListings[0]!;

  const chooseSection = (label: string) => {
    setActiveSection(label);
    setMobileNavOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#f5f3ed] text-[#292d29]">
      <div className="flex min-h-screen">
        <aside className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-[268px] flex-col border-r border-[#e6e2d8] bg-[#174c3a] text-white transition-transform lg:static lg:translate-x-0",
          mobileNavOpen ? "translate-x-0" : "-translate-x-full",
        )}>
          <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
            <Link to="/" className="leading-tight">
              <span className="block font-display text-2xl font-semibold tracking-wide">AbiaHome</span>
              <span className="text-[9px] font-bold tracking-[0.24em] text-[#d6bd83]">ADMINISTRATION</span>
            </Link>
            <button className="rounded-lg p-2 text-white/80 hover:bg-white/10 lg:hidden" onClick={() => setMobileNavOpen(false)} aria-label="Close navigation">
              <X className="size-5" />
            </button>
          </div>
          <div className="px-5 pb-3 pt-7 text-[10px] font-bold uppercase tracking-[0.2em] text-white/45">Workspace</div>
          <nav className="flex-1 space-y-1 px-3" aria-label="Admin navigation">
            {navigation.map(({ label, icon: Icon }) => (
              <button key={label} onClick={() => chooseSection(label)} className={cn(
                "flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition-colors",
                activeSection === label ? "bg-[#f4efe5] text-[#174c3a] shadow-sm" : "text-white/75 hover:bg-white/10 hover:text-white",
              )}>
                <Icon className="size-[18px]" />
                {label}
                {label === "Listings" && <span className="ml-auto rounded-full bg-[#b66f49] px-2 py-0.5 text-[10px] font-bold text-white">8</span>}
              </button>
            ))}
          </nav>
          <div className="m-4 rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#e2c98f]"><ShieldCheck className="size-4" /> Preview mode</div>
            <p className="mt-2 text-xs leading-5 text-white/60">Dashboard sample only. No live accounts or property records are connected.</p>
          </div>
          <div className="border-t border-white/10 p-4">
            <div className="flex items-center gap-3 rounded-xl px-2 py-2">
              <div className="grid size-9 place-items-center rounded-full bg-[#b69a61] text-sm font-bold text-[#292d29]">A</div>
              <div><p className="text-sm font-semibold">Admin preview</p><p className="text-[11px] text-white/50">Demo session · Not signed in</p></div>
            </div>
          </div>
        </aside>

        {mobileNavOpen && <button aria-label="Close navigation overlay" className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={() => setMobileNavOpen(false)} />}

        <main className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-[#e6e2d8] bg-[#fbfaf7]/95 px-4 backdrop-blur sm:px-7 lg:px-10">
            <div className="flex items-center gap-3">
              <button className="rounded-lg border border-[#e6e2d8] p-2 lg:hidden" onClick={() => setMobileNavOpen(true)} aria-label="Open navigation"><Menu className="size-5" /></button>
              <div>
                <p className="text-xs font-medium text-[#7b817a]">AbiaHome / Administration</p>
                <h1 className="font-display text-xl font-semibold sm:text-2xl">{activeSection}</h1>
              </div>
            </div>
            <div className="flex items-center gap-2 sm:gap-4">
              <span className="hidden rounded-full border border-[#e5dfd2] bg-[#f4efe5] px-3 py-1.5 text-[11px] font-semibold text-[#765f34] sm:inline-flex">DEMO ENVIRONMENT</span>
              <button aria-label="Notifications (demo)" className="relative rounded-full border border-[#e6e2d8] bg-white p-2.5 text-[#536057]"><Bell className="size-4" /><span className="absolute right-2 top-2 size-1.5 rounded-full bg-[#b66f49]" /></button>
              <Link to="/" className="hidden items-center gap-1 text-xs font-semibold text-[#174c3a] hover:underline sm:flex">View website <ArrowUpRight className="size-3.5" /></Link>
            </div>
          </header>

          <div className="mx-auto max-w-[1500px] space-y-6 p-4 sm:p-7 lg:p-10">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#b66f49]">Good day, AbiaHome team</p>
                <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight sm:text-4xl">Your property marketplace at a glance.</h2>
                <p className="mt-2 max-w-2xl text-sm text-[#70776f]">Monitor listings, review submissions and keep the marketplace organised.</p>
              </div>
              <Button variant="forest" className="w-fit rounded-full" onClick={() => chooseSection("Listings")}>Review listings <ArrowUpRight className="ml-1 size-4" /></Button>
            </div>

            <div className="flex items-start gap-3 rounded-2xl border border-[#e7d9b9] bg-[#fbf5e8] p-4 text-sm text-[#705b32]">
              <ShieldCheck className="mt-0.5 size-5 shrink-0" />
              <div><p className="font-bold">Preview only — not a secure admin area</p><p className="mt-1 leading-5 text-[#806f4e]">This screen uses sample figures and sample listings. There is no admin sign-in, database connection, approval action or live user data yet. Do not use it to make real moderation decisions.</p></div>
            </div>

            {activeSection === "Overview" || activeSection === "Listings" ? (
              <>
                <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5" aria-label="Marketplace summary">
                  {stats.map(({ label, value, note, icon: Icon, accent }) => (
                    <Card key={label} className="rounded-2xl border-[#e9e5dc] bg-white shadow-[0_3px_16px_rgba(41,45,41,0.04)]">
                      <CardContent className="p-5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-[#747c73]">{label}</span>
                          <span className={cn("grid size-9 place-items-center rounded-xl", accent ? "bg-[#fbf0df] text-[#b66f49]" : "bg-[#edf3ee] text-[#174c3a]")}><Icon className="size-[18px]" /></span>
                        </div>
                        <p className="mt-4 text-3xl font-semibold tabular-nums tracking-tight">{value}</p>
                        <p className="mt-1 text-[11px] text-[#9a9e96]">{note}</p>
                      </CardContent>
                    </Card>
                  ))}
                </section>

                <section className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(320px,0.85fr)]">
                  <Card className="overflow-hidden rounded-2xl border-[#e9e5dc] bg-white shadow-[0_3px_16px_rgba(41,45,41,0.04)]">
                    <div className="flex flex-col gap-3 border-b border-[#eeeae2] p-5 sm:flex-row sm:items-center sm:justify-between">
                      <div><h3 className="font-display text-xl font-semibold">Listing submissions</h3><p className="mt-1 text-xs text-[#858b83]">Sample records for the admin review workflow</p></div>
                      <Badge variant="outline" className="w-fit rounded-full border-[#eadfc9] bg-[#fbf5e8] text-[#80683b]">Demo records</Badge>
                    </div>
                    <div className="space-y-3 p-5">
                      <div className="flex flex-col gap-2 md:flex-row">
                        <div className="relative min-w-0 flex-1"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#92988f]" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search title, location or ID..." aria-label="Search listings" className="h-11 w-full rounded-xl border border-[#e7e4dc] bg-[#fcfbf8] pl-9 pr-3 text-sm outline-none transition focus:border-[#174c3a] focus:ring-2 focus:ring-[#174c3a]/10" /></div>
                        <div className="flex gap-2">
                          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter by status" className="h-11 min-w-0 flex-1 rounded-xl border border-[#e7e4dc] bg-[#fcfbf8] px-3 text-xs outline-none focus:border-[#174c3a]"><option>All statuses</option><option>Pending review</option><option>Approved</option><option>Rejected</option></select>
                          <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} aria-label="Filter by category" className="h-11 min-w-0 flex-1 rounded-xl border border-[#e7e4dc] bg-[#fcfbf8] px-3 text-xs outline-none focus:border-[#174c3a]"><option>All categories</option><option>Houses for rent</option><option>Commercial rentals</option><option>Houses for sale</option><option>Land for sale</option></select>
                        </div>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[650px] text-left text-sm">
                          <thead><tr className="border-b border-[#eeeae2] text-[10px] font-bold uppercase tracking-[0.12em] text-[#939990]"><th className="py-3 pr-3">Property</th><th className="px-3 py-3">Location</th><th className="px-3 py-3">Price</th><th className="px-3 py-3">Status</th><th className="py-3 pl-3">Open</th></tr></thead>
                          <tbody>
                            {filteredListings.map((listing) => (
                              <tr key={listing.id} className={cn("cursor-pointer border-b border-[#f0eee8] transition hover:bg-[#f8f8f3]", selectedId === listing.id && "bg-[#f1f5f0]")} onClick={() => setSelectedId(listing.id)}>
                                <td className="py-4 pr-3"><p className="max-w-[220px] truncate font-semibold text-[#303a32]">{listing.title}</p><p className="mt-1 text-[10px] text-[#969b93]">{listing.id} · {listing.category}</p></td>
                                <td className="px-3 py-4 text-xs text-[#687168]">{listing.location}</td>
                                <td className="px-3 py-4 whitespace-nowrap text-xs font-semibold">{listing.price}</td>
                                <td className="px-3 py-4"><StatusBadge status={listing.status} /></td>
                                <td className="py-4 pl-3"><button onClick={(event) => { event.stopPropagation(); setSelectedId(listing.id); }} className="rounded-lg p-2 text-[#174c3a] hover:bg-[#e9f0e9]" aria-label={`View ${listing.title}`}><ArrowUpRight className="size-4" /></button></td>
                              </tr>
                            ))}
                            {filteredListings.length === 0 && <tr><td colSpan={5} className="py-12 text-center text-sm text-[#899087]">No sample listings match those filters.</td></tr>}
                          </tbody>
                        </table>
                      </div>
                      <p className="text-[11px] text-[#969b93]">Showing {filteredListings.length} of {demoListings.length} sample listings.</p>
                    </div>
                  </Card>

                  <Card className="rounded-2xl border-[#e9e5dc] bg-white shadow-[0_3px_16px_rgba(41,45,41,0.04)]">
                    <div className="border-b border-[#eeeae2] p-5"><h3 className="font-display text-xl font-semibold">Review details</h3><p className="mt-1 text-xs text-[#858b83]">Select a row to inspect its sample details</p></div>
                    <CardContent className="space-y-4 p-5">
                      <div className="flex h-36 items-center justify-center rounded-xl border border-dashed border-[#d8d8ca] bg-[#f3f1e9]">
                        <div className="text-center text-[#879087]"><Building2 className="mx-auto size-8" /><p className="mt-2 text-xs font-medium">Demo photo placeholder</p><p className="mt-1 text-[10px]">No real property image supplied</p></div>
                      </div>
                      <div><div className="flex flex-wrap items-center justify-between gap-2"><p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#b66f49]">{selectedListing.id}</p><StatusBadge status={selectedListing.status} /></div><h4 className="mt-2 font-display text-xl font-semibold leading-snug">{selectedListing.title}</h4><p className="mt-1 text-sm font-semibold text-[#174c3a]">{selectedListing.price}</p></div>
                      <div className="space-y-3 border-y border-[#eeeae2] py-4 text-xs">
                        <p className="flex items-center gap-2 text-[#687168]"><MapPin className="size-4 text-[#b69a61]" />{selectedListing.location}</p>
                        <p className="flex items-center gap-2 text-[#687168]"><Building2 className="size-4 text-[#b69a61]" />{selectedListing.category}</p>
                        <p className="flex items-center gap-2 text-[#687168]"><CalendarDays className="size-4 text-[#b69a61]" />Submitted {selectedListing.submitted}</p>
                        <p className="flex items-center gap-2 text-[#687168]"><Users className="size-4 text-[#b69a61]" />{selectedListing.owner}</p>
                      </div>
                      <div><p className="text-xs font-bold text-[#3d473e]">Review checklist</p><ul className="mt-2 space-y-2 text-xs text-[#737c72]"><li className="flex items-center gap-2"><span className="size-1.5 rounded-full bg-[#b69a61]" />Confirm owner identity</li><li className="flex items-center gap-2"><span className="size-1.5 rounded-full bg-[#b69a61]" />Check property ownership or authority</li><li className="flex items-center gap-2"><span className="size-1.5 rounded-full bg-[#b69a61]" />Review photos and location details</li><li className="flex items-center gap-2"><span className="size-1.5 rounded-full bg-[#b69a61]" />Confirm price and contact information</li></ul></div>
                      <div className="grid grid-cols-2 gap-2"><Button disabled variant="forest" className="rounded-xl">Approve (disabled)</Button><Button disabled variant="outline" className="rounded-xl">Reject (disabled)</Button></div>
                      <p className="text-[10px] leading-4 text-[#9a9e96]">Actions are disabled in this preview. No listing status can be changed here.</p>
                    </CardContent>
                  </Card>
                </section>
              </>
            ) : (
              <PreviewSection
                title={activeSection}
                description={previewPanels[activeSection]?.description ?? "Preview workspace"}
                columns={previewPanels[activeSection]?.columns ?? []}
                rows={previewPanels[activeSection]?.rows ?? []}
              />
            )}}

            <footer className="flex flex-col justify-between gap-2 border-t border-[#e6e2d8] pt-5 text-[11px] text-[#969b93] sm:flex-row"><span>© 2026 AbiaHome · Find. Verify. Move in.</span><span>Admin dashboard preview · No live data</span></footer>
          </div>
        </main>
      </div>
    </div>
  );
}
