import { useEffect, useMemo, useState } from 'react';
import { generateCouponQrMatrix } from '../utils/qrGenerator';
import { downloadTeamProfileQrSheet } from '../utils/teamQrDownload';
import { subscribeSupabaseChanges } from '../lib/supabaseRealtime';
import { ArrowLeft, ArrowUpRight, Github, Globe2, Linkedin, Search, Sparkles, Users } from 'lucide-react';

const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL || 'https://iwyvxvnazpabhixogcks.supabase.co').replace(/\/$/, '');
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_7gwQdjQA-kiqJctUj0ZuhQ_uw-q9do8';

type Member = {
  id: string;
  member_name: string;
  member_role?: string | null;
  bio?: string | null;
  linkedin_url?: string | null;
  display_order?: number | null;
};

type Team = {
  id: string;
  team_name: string;
  team_slug: string;
  track: string;
  project_title?: string | null;
  project_summary?: string | null;
  problem_statement?: string | null;
  proposed_solution?: string | null;
  technologies?: string[] | null;
  logo_url?: string | null;
  github_url?: string | null;
  demo_url?: string | null;
  college_name?: string | null;
  display_order?: number | null;
  checked_in?: boolean | null;
  checked_in_at?: string | null;
  finalist_members?: Member[];
};

const TRACKS = ['All Tracks', 'Sustainable Development', 'Agentic AI and Web Development', 'IoT, Robotics and Automation'];
const OFFICIAL_TEAM_NUMBERS: Record<string, number> = {
  biobloom:1,kilbsys:2,glorex:3,biocircuits:4,infiniteignity:5,ign8:6,hawks:7,vanguardiff:8,elevatex:9,schrodingerscat:10,hector44:11,alpha:12,teamlevana:13,squad:14,darkdecoders:15,ccoda:16,nexusfirst:17,ripplers:18,famstrix:19,logicloop:20,embeddedrebels:21,quadrant:22,raghava:23,techhunters:24,quantumminds:25,cigazz:26,gandivax:27,localx:28,bitblazers:29,zinia:30,revoltx:31,teamnexus:32,thermotech:33,
};
const officialTeamNumber = (name: string, fallback: number) =>
  OFFICIAL_TEAM_NUMBERS[name.toLowerCase().replace(/[^a-z0-9]/g, '')] ?? fallback;

const TRACK_ACCENTS: Record<string, string> = {
  'Sustainable Development': 'text-emerald-300 border-emerald-400/30 bg-emerald-400/10',
  'Agentic AI and Web Development': 'text-cyan-300 border-cyan-400/30 bg-cyan-400/10',
  'IoT, Robotics and Automation': 'text-amber-300 border-amber-400/30 bg-amber-400/10',
};

async function fetchTeams(slug?: string): Promise<Team[]> {
  const query = new URLSearchParams({
    select: '*,finalist_members(*)',
    order: 'display_order.asc,team_name.asc',
  });
  if (slug) query.set('team_slug', `eq.${slug}`);
  const response = await fetch(`${SUPABASE_URL}/rest/v1/finalist_teams?${query.toString()}`, {
    headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
  });
  if (!response.ok) throw new Error(`Unable to load finalist data (HTTP ${response.status}).`);
  const rows = (await response.json()) as Team[];
  return rows.map((team) => ({
    ...team,
    finalist_members: [...(team.finalist_members || [])].sort(
      (a, b) => (a.display_order ?? 999) - (b.display_order ?? 999),
    ),
  }));
}

function ExternalLink({ href, children }: { href?: string | null; children: React.ReactNode }) {
  if (!href || !/^https?:\/\//i.test(href)) return null;
  return <a href={href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm text-white/80 transition hover:border-emerald-300/60 hover:text-emerald-200">{children}<ArrowUpRight size={15} /></a>;
}

function BackLink({ href = '/finalists', children = 'All finalists' }: { href?: string; children?: React.ReactNode }) {
  return <a href={href} className="inline-flex items-center gap-2 text-sm text-emerald-200/80 transition hover:text-emerald-100"><ArrowLeft size={16} />{children}</a>;
}

function PageShell({ children }: { children: React.ReactNode }) {
  return <main className="min-h-screen bg-[#060a08] text-[#f3f7f5] selection:bg-emerald-300 selection:text-black">
    <div className="pointer-events-none fixed inset-0 opacity-40" style={{ backgroundImage: 'radial-gradient(ellipse at 50% 0%, rgba(16,185,129,.16), transparent 55%), linear-gradient(rgba(52,211,153,.035) 1px, transparent 1px), linear-gradient(90deg, rgba(52,211,153,.035) 1px, transparent 1px)', backgroundSize: 'auto, 54px 54px, 54px 54px' }} />
    <div className="relative mx-auto w-full max-w-7xl px-5 py-8 sm:px-8 lg:px-12">{children}</div>
  </main>;
}

function LoadingState() {
  return <div className="grid min-h-[55vh] place-items-center text-center"><div><div className="mx-auto mb-4 h-9 w-9 animate-spin rounded-full border-2 border-emerald-300/20 border-t-emerald-300" /><p className="text-sm tracking-wide text-white/55">Loading finalist details…</p></div></div>;
}

function ErrorState({ message }: { message: string }) {
  return <div className="rounded-2xl border border-rose-300/20 bg-rose-300/5 p-6 text-rose-100"><p className="font-semibold">We couldn’t load this page.</p><p className="mt-2 text-sm text-rose-100/70">{message}</p><button onClick={() => window.location.reload()} className="mt-4 rounded-full border border-rose-200/30 px-4 py-2 text-sm hover:bg-rose-200/10">Try again</button></div>;
}

function TeamCard({ team, teamNumber }: { team: Team; teamNumber: number }) {
  return <article className="group flex h-full flex-col rounded-2xl border border-white/10 bg-white/[0.035] p-5 transition duration-300 hover:-translate-y-1 hover:border-emerald-300/40 hover:bg-white/[0.06] sm:p-6">
    <div className="flex items-start justify-between gap-3">
      <span className={`rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-[.16em] ${TRACK_ACCENTS[team.track] || 'border-white/20 text-white/60'}`}>{team.track}</span>
      <ArrowUpRight className="shrink-0 text-white/35 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-emerald-200" size={19} />
    </div>
    <div className="mt-5 flex flex-wrap items-center gap-2"><p className="text-[10px] font-semibold uppercase tracking-[.22em] text-emerald-300/70">Team {String(teamNumber).padStart(2, '0')}</p><span className={`rounded-full border px-2.5 py-1 text-[9px] font-semibold uppercase tracking-wider ${team.checked_in ? 'border-emerald-300/40 text-emerald-200' : 'border-amber-200/30 text-amber-100/75'}`}>{team.checked_in ? 'Final Check-In Complete' : 'Final Check-In Pending'}</span></div>
    <div className="mt-3 flex items-center gap-3">
      {team.logo_url ? <img src={team.logo_url} alt="" className="h-12 w-12 rounded-xl border border-white/10 bg-black/30 object-cover" /> : <div className="grid h-12 w-12 place-items-center rounded-xl border border-emerald-300/20 bg-emerald-300/10 text-lg font-bold text-emerald-200">{team.team_name.slice(0, 1)}</div>}
      <div><h2 className="text-2xl leading-none tracking-wide">{team.team_name}</h2><p className="mt-1 text-xs text-white/40">{team.college_name || 'IGNITE 2.0 Finalist'}</p></div>
    </div>
    <h3 className="mt-6 text-lg font-semibold text-white/90">{team.project_title || 'Project details coming soon'}</h3>
    <div className="mt-3 flex-1">
      <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-emerald-300/70">Problem statement</p>
      <p className="mt-2 whitespace-pre-line text-sm leading-6 text-white/60">{team.problem_statement || team.project_summary || 'Problem statement details will be shared soon.'}</p>
      {team.proposed_solution && <p className="mt-3 text-sm leading-6 text-white/45"><span className="font-semibold text-white/65">Proposed solution: </span>{team.proposed_solution}</p>}
    </div>
    <div className="mt-5 border-t border-white/10 pt-4">
      <div className="mb-3 flex items-center gap-2 text-xs text-white/45"><Users size={14} />{team.finalist_members?.length || 0} team members</div>
      <div className="space-y-2">
        {(team.finalist_members || []).map((member) => <div key={member.id} className="flex items-center justify-between gap-3 text-sm"><span className="text-white/75">{member.member_name}</span>{member.linkedin_url && <a href={member.linkedin_url} target="_blank" rel="noreferrer"  aria-label={member.member_name + ' LinkedIn'} className="shrink-0 text-emerald-200/75 hover:text-emerald-100"><Linkedin size={16} /></a>}</div>)}
      </div>
      <a href={`/finalists/${encodeURIComponent(team.team_slug)}`} className="mt-4 inline-flex text-xs font-semibold text-emerald-200 hover:text-emerald-100">Open full profile ↗</a>
    </div>
  </article>;
}

function DirectoryPage() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [track, setTrack] = useState('All Tracks');
  const [search, setSearch] = useState('');

  useEffect(() => {
    let active = true;
    const refresh = () => fetchTeams().then((rows) => { if (active) setTeams(rows); }).catch((e: unknown) => { if (active) setError(e instanceof Error ? e.message : 'Please try again.'); }).finally(() => { if (active) setLoading(false); });
    void refresh();
    const unsubscribe = subscribeSupabaseChanges(SUPABASE_URL, SUPABASE_KEY, ['finalist_teams', 'finalist_members'], refresh);
    const fallback = window.setInterval(refresh, 30000);
    return () => { active = false; unsubscribe(); window.clearInterval(fallback); };
  }, []);

  const filtered = useMemo(() => teams.filter((team) => {
    const matchesTrack = track === 'All Tracks' || team.track === track;
    const term = search.trim().toLowerCase();
    const matchesSearch = !term || [team.team_name, team.project_title, team.project_summary, team.college_name].some((value) => value?.toLowerCase().includes(term));
    return matchesTrack && matchesSearch;
  }), [teams, track, search]);

  return <PageShell>
    <header className="mb-14 border-b border-emerald-300/15 pb-8">
      <a href="/" className="text-xs font-semibold uppercase tracking-[.28em] text-emerald-300">IGNITE 2.0 · Finale</a>
      <div className="mt-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div><p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[.28em] text-emerald-300/70"><Sparkles size={14} /> The finalists</p><h1 className="text-5xl leading-[.95] sm:text-7xl">Meet the teams<span className="text-emerald-300">.</span></h1><p className="mt-5 max-w-xl text-sm leading-7 text-white/55">Discover the innovators, ideas and projects selected for the IGNITE 2.0 finale.</p></div>
        <div className="flex gap-8 text-left md:pb-2"><div><p className="text-3xl font-semibold">{loading ? '—' : teams.length}</p><p className="mt-1 text-[10px] uppercase tracking-[.2em] text-white/40">Finalist teams</p></div><div><p className="text-3xl font-semibold">{loading ? '—' : teams.reduce((n, t) => n + (t.finalist_members?.length || 0), 0)}</p><p className="mt-1 text-[10px] uppercase tracking-[.2em] text-white/40">Innovators</p></div></div>
      </div>
    </header>
    <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-wrap gap-2">{TRACKS.map((item) => <button key={item} onClick={() => setTrack(item)} className={`rounded-full border px-4 py-2 text-xs transition ${track === item ? 'border-emerald-300 bg-emerald-300 text-[#06100b]' : 'border-white/10 text-white/55 hover:border-white/30 hover:text-white'}`}>{item}</button>)}</div>
      <label className="flex items-center gap-3 rounded-full border border-white/10 bg-white/[.035] px-4 py-2.5 lg:w-64"><Search size={16} className="text-white/35" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search teams or projects…" className="w-full bg-transparent text-sm outline-none placeholder:text-white/30" /></label>
    </div>
    {loading ? <LoadingState /> : error ? <ErrorState message={error} /> : <>
      <p className="mb-5 text-xs text-white/35">Showing {filtered.length} of {teams.length} teams</p>
      {filtered.length ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{filtered.map((team) => <TeamCard key={team.id} team={team} teamNumber={officialTeamNumber(team.team_name, teams.indexOf(team) + 1)} />)}</div> : <div className="rounded-2xl border border-white/10 p-10 text-center text-white/50">No teams match that search. Try another name or track.</div>}
    </>}
    <footer className="mt-16 border-t border-white/10 pt-6 text-xs text-white/30">IGNITE 2.0 Finale · Celebrating ideas that move the future forward.</footer>
  </PageShell>;
}

function ProfilePage({ slug }: { slug: string }) {
  const [team, setTeam] = useState<Team | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    const refresh = () => fetchTeams(slug).then((rows) => {
      if (active) {
        setTeam(rows[0] || null);
        setError('');
      }
    }).catch((e: unknown) => {
      if (active) setError(e instanceof Error ? e.message : 'Please try again.');
    }).finally(() => { if (active) setLoading(false); });
    void refresh();
    const unsubscribe = subscribeSupabaseChanges(SUPABASE_URL, SUPABASE_KEY, ['finalist_teams', 'finalist_members'], refresh);
    // Keep profiles fresh if a browser drops its Realtime connection.
    const fallback = window.setInterval(refresh, 30000);
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') void refresh();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      active = false;
      unsubscribe();
      window.clearInterval(fallback);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [slug]);
  const profileQr = useMemo(() => team ? generateCouponQrMatrix(`${window.location.origin}/finalists/${encodeURIComponent(team.team_slug)}`) : null, [team]);

  if (loading) return <PageShell><LoadingState /></PageShell>;
  if (error) return <PageShell><BackLink /><div className="mt-8"><ErrorState message={error} /></div></PageShell>;
  if (!team) return <PageShell><BackLink /><div className="py-24 text-center"><p className="text-sm text-white/45">This finalist profile could not be found.</p><a href="/finalists" className="mt-5 inline-block text-emerald-200 underline underline-offset-4">Browse all finalists</a></div></PageShell>;

  return <PageShell>
    <div className="mb-10 flex flex-wrap items-center justify-between gap-4"><BackLink /><a href="/" className="text-xs font-semibold uppercase tracking-[.22em] text-emerald-300">IGNITE 2.0 · Finale</a></div>
    <section className="border-b border-emerald-300/15 pb-12">
      <span className={`inline-flex rounded-full border px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[.18em] ${TRACK_ACCENTS[team.track] || 'border-white/20 text-white/60'}`}>{team.track}</span>
      <div className="mt-7 flex flex-col gap-7 sm:flex-row sm:items-center">
        {team.logo_url && <img src={team.logo_url} alt={`${team.team_name} logo`} className="h-24 w-24 rounded-2xl border border-white/10 bg-black/30 object-cover" />}
        <div><p className="mb-2 text-xs uppercase tracking-[.24em] text-emerald-300">Team {String(officialTeamNumber(team.team_name, 1)).padStart(2, '0')} · Finalist team</p><h1 className="text-5xl leading-none sm:text-7xl">{team.team_name}<span className="text-emerald-300">.</span></h1><p className="mt-3 text-sm text-white/45">{team.college_name}</p></div>
      </div>
      <h2 className="mt-10 max-w-4xl text-3xl leading-tight sm:text-5xl">{team.project_title || 'Project overview'}</h2>
      {team.project_summary && <p className="mt-5 max-w-3xl text-base leading-8 text-white/65">{team.project_summary}</p>}
      <div className="mt-7 flex flex-wrap gap-2"><ExternalLink href={team.demo_url}><Globe2 size={15} />Live demo</ExternalLink><ExternalLink href={team.github_url}><Github size={15} />GitHub</ExternalLink></div>
      {profileQr && <div className="mt-8 inline-flex items-center gap-4 rounded-2xl border border-emerald-300/20 bg-white/[.035] p-4"><svg viewBox={`0 0 ${profileQr.size + 8} ${profileQr.size + 8}`} role="img" aria-label={`QR code linking to ${team.team_name} profile`} shapeRendering="crispEdges" className="h-28 w-28 rounded-lg bg-white p-2">{profileQr.modules.map((row, r) => row.map((dark, col) => dark ? <rect key={`${r}-${col}`} x={col + 4} y={r + 4} width="1" height="1" fill="#000" /> : null))}</svg><div><p className="text-xs font-semibold uppercase tracking-[.18em] text-emerald-300">Team profile QR</p><p className="mt-2 max-w-xs text-sm leading-6 text-white/55">Scan to open this team's live profile page.</p><a className="mt-2 inline-block text-xs text-emerald-200 underline underline-offset-4" href={`${window.location.origin}/finalists/${encodeURIComponent(team.team_slug)}`}>Open profile link</a><button type="button" onClick={() => downloadTeamProfileQrSheet(`${window.location.origin}/finalists/${encodeURIComponent(team.team_slug)}`, team.team_name)} className="mt-3 inline-flex rounded-full border border-emerald-300/40 px-4 py-2 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-300/10">Download A4 QR Sheet</button></div></div>}
    </section>
    <section className="border-b border-white/10 py-6"><p className={`inline-flex rounded-full border px-3 py-2 text-xs font-semibold uppercase tracking-[.16em] ${team.checked_in ? 'border-emerald-300/40 text-emerald-200' : 'border-amber-200/30 text-amber-100/75'}`}>{team.checked_in ? 'Final Check-In Complete' : 'Final Check-In Pending'}</p>{team.checked_in_at && <p className="mt-2 text-xs text-white/40">Checked in at {new Date(team.checked_in_at).toLocaleString()}</p>}</section>
    <section className="grid gap-10 border-b border-white/10 py-12 md:grid-cols-2">
      <div><p className="mb-4 text-[10px] font-semibold uppercase tracking-[.24em] text-emerald-300">01 / The challenge</p><h2 className="mb-4 text-3xl">Problem statement</h2><p className="whitespace-pre-line text-sm leading-8 text-white/60">{team.problem_statement || 'Details will be shared soon.'}</p></div>
      <div><p className="mb-4 text-[10px] font-semibold uppercase tracking-[.24em] text-emerald-300">02 / The approach</p><h2 className="mb-4 text-3xl">Proposed solution</h2><p className="whitespace-pre-line text-sm leading-8 text-white/60">{team.proposed_solution || 'Details will be shared soon.'}</p></div>
    </section>
    {!!team.technologies?.length && <section className="border-b border-white/10 py-10"><p className="mb-5 text-[10px] font-semibold uppercase tracking-[.24em] text-emerald-300">03 / The toolkit</p><h2 className="mb-5 text-3xl">Technologies</h2><div className="flex flex-wrap gap-2">{team.technologies.map((tech) => <span key={tech} className="rounded-full border border-white/10 bg-white/[.04] px-4 py-2 text-sm text-white/65">{tech}</span>)}</div></section>}
    <section className="py-12"><div className="mb-7 flex items-end justify-between"><div><p className="mb-3 text-[10px] font-semibold uppercase tracking-[.24em] text-emerald-300">04 / The people</p><h2 className="text-3xl sm:text-4xl">Meet the team</h2></div><span className="text-xs text-white/35">{team.finalist_members?.length || 0} members</span></div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{(team.finalist_members || []).map((member) => <article key={member.id} className="rounded-2xl border border-white/10 bg-white/[.035] p-5"><div className="flex items-start justify-between gap-3"><div className="flex items-center gap-3"><div><h3 className="text-xl">{member.member_name}</h3><p className="mt-1 text-xs uppercase tracking-[.12em] text-emerald-200/70">{member.member_role || 'Team member'}</p></div></div>{member.linkedin_url && <a href={member.linkedin_url} target="_blank" rel="noreferrer" aria-label={`${member.member_name} LinkedIn`} className="text-white/45 hover:text-emerald-200"><Linkedin size={18} /></a>}</div>{member.bio && <p className="mt-4 text-sm leading-6 text-white/50">{member.bio}</p>}</article>)}</div>
    </section>
    <div className="border-t border-white/10 pt-6"><BackLink /></div>
  </PageShell>;
}

export default function FinalistsDirectory() {
    const path = window.location.pathname.replace(/\/+$/, '') || '/finalists';
    const match = path.match(/^\/finalists?\/([^/]+)$/);
  const slug = match ? decodeURIComponent(match[1]).toLowerCase() : '';
  return slug ? <ProfilePage slug={slug} /> : <DirectoryPage />;
}
