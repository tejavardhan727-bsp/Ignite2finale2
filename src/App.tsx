/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { subscribeSupabaseChanges } from './lib/supabaseRealtime';
import FinalistsDirectory from './components/FinalistsDirectory';
import {
  GalleryCorridor,
  type CorridorItem,
  type GalleryCorridorHandle,
} from './components/ui/gallery-corridor';
import { SpiderCursor } from './components/ui/spider-cursor';
import { IntroVideoPlayer } from './components/IntroVideoPlayer';
import { TunnelEntranceGate } from './components/TunnelEntranceGate';
import { PortalHeader } from './components/PortalHeader';
import {
  BackgroundAudio,
  type BackgroundAudioHandle,
} from './components/BackgroundAudio';
import { SectionOverlay } from './components/SectionOverlay';
import { ParticipantDetailsSection } from './components/sections/ParticipantDetailsSection';
import { EventTimelineSection } from './components/sections/EventTimelineSection';
import { FoodCouponsSection } from './components/sections/FoodCouponsSection';
import { PitchingSlotsSection } from './components/sections/PitchingSlotsSection';
import { JudgesPanelSection } from './components/sections/JudgesPanelSection';
import { HelpDeskSection } from './components/sections/HelpDeskSection';
import { AssignedVolunteersSection } from './components/sections/AssignedVolunteersSection';
import { ViewParticipantsSection } from './components/sections/ViewParticipantsSection';
import {
  buildCouponsForTeam,
  buildPitchingQueueForTeam,
  CORRIDOR_SECTIONS,
  DEFAULT_ANNOUNCEMENTS,
  DEFAULT_EVENT_CONFIG,
  DEFAULT_TIMELINE,
  JUDGES_PANEL,
  ORGANISING_TEAM,
  SAMPLE_TEAMS,
} from './data/portalData';
import type {
  EventMetaConfig,
  OrganisingMember,
  ParticipantTeam,
  ParticipantLunchCoupon,
  SectionId,
} from './types/portal';

const STORAGE_KEY = 'ignite_2_portal_state_v3';

const OFFICIAL_TEAM_NUMBERS: Record<string, number> = {
  biobloom:1,kilbsys:2,glorex:3,biocircuits:4,infiniteignity:5,ign8:6,hawks:7,vanguardiff:8,elevatex:9,schrodingerscat:10,hector44:11,alpha:12,teamlevana:13,squad:14,darkdecoders:15,ccoda:16,nexusfirst:17,ripplers:18,famstrix:19,logicloop:20,embeddedrebels:21,quadrant:22,raghava:23,techhunters:24,quantumminds:25,cigazz:26,gandivax:27,localx:28,bitblazers:29,zinia:30,revoltx:31,teamnexus:32,thermotech:33,
};
const officialTeamNumber = (name: string, fallback: number) =>
  OFFICIAL_TEAM_NUMBERS[name.toLowerCase().replace(/[^a-z0-9]/g, '')] ?? fallback;

const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL || 'https://iwyvxvnazpabhixogcks.supabase.co').replace(/\/$/, '');
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_7gwQdjQA-kiqJctUj0ZuhQ_uw-q9do8';

async function fetchAdminPortalRecords(): Promise<Record<string, any[]>> {
  const query = new URLSearchParams({ select: 'module,record_key,payload', module: 'neq.auditLogs' });
  const response = await fetch(`${SUPABASE_URL}/rest/v1/admin_records?${query.toString()}`, {
    headers: { apikey: SUPABASE_KEY, Authorization: 'Bearer ' + SUPABASE_KEY },
    cache: 'no-store',
  });
  if (!response.ok) throw new Error('Could not load shared portal updates (HTTP ' + response.status + ').');
  const rows: Array<{ module: string; payload: any }> = await response.json();
  return rows.reduce((acc, row) => {
    if (row.payload?.__initialized) {
      (acc.__initializedModules ??= []).push(row.module);
    } else {
      (acc[row.module] ??= []).push(row.payload);
    }
    return acc;
  }, {} as Record<string, any[]>);
}

async function fetchFinalistTeams(teamSlug?: string): Promise<ParticipantTeam[]> {
  interface SupabaseMemberRow {
    id: string;
    member_name: string;
    member_role?: string;
    department?: string;
    email?: string;
    phone?: string;
    linkedin_url?: string;
    display_order?: number;
  }
  interface SupabaseTeamRow {
    id: string;
    team_slug: string;
    team_name: string;
    registration_id?: string;
    registration_status?: ParticipantTeam['registrationStatus'];
    checked_in?: boolean;
    checked_in_at?: string;
    assigned_volunteer_id?: string;
    college_name?: string;
    track?: string;
    project_title?: string;
    problem_statement?: string;
    project_summary?: string;
    proposed_solution?: string;
    degree?: string;
    team_size?: number;
    display_order?: number;
    offline_14_dec?: string;
    finalist_members?: SupabaseMemberRow[];
  }
  const query = new URLSearchParams({ select: '*,finalist_members(*)', order: 'display_order.asc,team_name.asc' });
  // Individual profile routes fetch only their own row and its members. This
  // avoids waiting for the full finalist directory before rendering the profile.
  if (teamSlug) query.set('team_slug', `eq.${teamSlug}`);
  const response = await fetch(SUPABASE_URL + '/rest/v1/finalist_teams?' + query.toString(), {
    headers: { apikey: SUPABASE_KEY, Authorization: 'Bearer ' + SUPABASE_KEY },
  });
  if (!response.ok) throw new Error('Could not load finalist teams (HTTP ' + response.status + ').');
  const rows = (await response.json()) as SupabaseTeamRow[];
  return rows.map((row, index) => {
    const members = [...(row.finalist_members || [])]
      .sort((a, b) => (a.display_order ?? 999) - (b.display_order ?? 999))
      .map((member) => {
        return {
        id: member.id,
        name: member.member_name,
        department: member.department || '',
        email: member.email || '',
        phone: member.phone || '',
        linkedin: member.linkedin_url || '',
        isLeader: /lead/i.test(member.member_role || ''),
      };
      });
    const projectParts = [
      row.problem_statement && row.project_title ? row.problem_statement : '',
      row.project_summary,
      row.proposed_solution ? 'Proposed solution: ' + row.proposed_solution : '',
    ].filter(Boolean);
    return {
      profileKey: row.team_slug,
      profileLabel: row.team_name,
      teamNumber: officialTeamNumber(row.team_name, index + 1),
      teamId: row.registration_id || row.team_slug || row.id,
      registrationId: row.registration_id || '',
      teamName: row.team_name,
      college: row.college_name || '',
      department: row.track || '',
      track: row.track || '',
      registrationStatus: row.registration_status || 'Confirmed Finalist',
      checkedIn: Boolean(row.checked_in),
      checkedInAt: row.checked_in_at || '',
      degree: row.degree || '',
      teamSize: row.team_size || members.length,
      offlineParticipation: row.offline_14_dec || '',
      projectTitle: row.project_title || row.problem_statement || 'Project details',
      projectAbstract: projectParts.join('\n\n'),
      members,
      assignedPitchSlotId: '',
      assignedVolunteerId: row.assigned_volunteer_id || '',
    };
  });
}

// Exact 11-color Doomsday palette accents for the 7 dark opaque Avengers squares
const TUNNEL_BOX_THEMES: Record<
  SectionId,
  { accent: string; bgPrimary: string; bgSecondary: string; text: string }
> = {
  'participant-details': {
    bgPrimary: '#1D761C',
    bgSecondary: '#152416',
    accent: '#41D54B',
    text: '#DBD8CC',
  },
  'event-timeline': {
    bgPrimary: '#38A88E',
    bgSecondary: '#152416',
    accent: '#07C894',
    text: '#DBD8CC',
  },
  'food-coupons': {
    bgPrimary: '#78461B',
    bgSecondary: '#B07D37',
    accent: '#B07D37',
    text: '#DBD8CC',
  },
  'pitching-slots': {
    bgPrimary: '#07C894',
    bgSecondary: '#1D761C',
    accent: '#07C894',
    text: '#DBD8CC',
  },
  'judges-panel': {
    bgPrimary: '#585855',
    bgSecondary: '#71826A',
    accent: '#41D54B',
    text: '#DBD8CC',
  },
  'help-desk': {
    bgPrimary: '#B07D37',
    bgSecondary: '#78461B',
    accent: '#B07D37',
    text: '#DBD8CC',
  },
  'assigned-volunteers': {
    bgPrimary: '#152416',
    bgSecondary: '#1D761C',
    accent: '#07C894',
    text: '#DBD8CC',
  },
  'view-participants': {
    bgPrimary: '#1D761C',
    bgSecondary: '#06130D',
    accent: '#41D54B',
    text: '#DBD8CC',
  },
  announcements: {
    bgPrimary: '#1D761C',
    bgSecondary: '#152416',
    accent: '#41D54B',
    text: '#DBD8CC',
  },
};

interface PersistedPortalState {
  activeProfileKey: string;
  teams: ParticipantTeam[];
  eventConfig: EventMetaConfig;
  redeemedCoupons: Record<string, string>;
  couponDiets: Record<string, 'Veg' | 'Non-Veg'>;
}

function loadInitialState(): PersistedPortalState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedPortalState>;
      return {
        // Keep the legacy portal's editable team state separate from finalist directory data.
        activeProfileKey: SAMPLE_TEAMS[0].profileKey,
        teams: SAMPLE_TEAMS,
        eventConfig: parsed.eventConfig ?? DEFAULT_EVENT_CONFIG,
        redeemedCoupons: parsed.redeemedCoupons ?? {},
        couponDiets: parsed.couponDiets ?? {},
      };
    }
  } catch {
    // Fall back gracefully if storage is unavailable
  }

  return {
    activeProfileKey: SAMPLE_TEAMS[0].profileKey,
    teams: SAMPLE_TEAMS,
    eventConfig: DEFAULT_EVENT_CONFIG,
    redeemedCoupons: {},
    couponDiets: {},
  };
}

function PortalApp({ initialTeamSlug }: { initialTeamSlug?: string }) {
  const isIndividualProfile = Boolean(initialTeamSlug);
  const [finalistTeams, setFinalistTeams] = useState<ParticipantTeam[]>([]);
  const [sharedRecords, setSharedRecords] = useState<Record<string, any[]>>({});
  const [participantCoupons, setParticipantCoupons] = useState<ParticipantLunchCoupon[]>([]);
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState('');
  const [portalState, setPortalState] = useState<PersistedPortalState>(loadInitialState);
  // Every route loads the complete original website experience.
  // The finalist slug only changes the data shown inside Team Details.
  const [showIntro, setShowIntro] = useState<boolean>(true);
  const [introReplayMode, setIntroReplayMode] = useState<boolean>(false);
  const [entered, setEntered] = useState<boolean>(false);
  const [exploringIndex, setExploringIndex] = useState<number | null>(null);
  const [activeTunnelIndex, setActiveTunnelIndex] = useState<number>(0);
  const [isAtTunnelEntry, setIsAtTunnelEntry] = useState<boolean>(true);
  const [showTunnelReplay, setShowTunnelReplay] = useState<boolean>(true);
  const [audioActive, setAudioActive] = useState<boolean>(false);

  const audioControllerRef = useRef<BackgroundAudioHandle | null>(null);
  const corridorRef = useRef<GalleryCorridorHandle | null>(null);

  const handleToggleAudio = () => {
    audioControllerRef.current?.toggleAudio();
  };

  const handleReplayIntro = () => {
    setExploringIndex(null);
    setIntroReplayMode(true);
    setShowIntro(true);
  };

  const handleIntroComplete = () => {
    setShowIntro(false);
    audioControllerRef.current?.playFromGesture();
  };

  const handleEnterGate = () => {
    setEntered(true);
    audioControllerRef.current?.playFromGesture();
    corridorRef.current?.enterWithWarp();
  };

  const handleGoHome = () => {
    setExploringIndex(null);
    corridorRef.current?.goHome();
  };

  useEffect(() => {
    let active = true;
    const refreshTeams = async () => {
      try {
        const teams = await fetchFinalistTeams(initialTeamSlug);
        if (active) setFinalistTeams((previous) =>
          JSON.stringify(previous) === JSON.stringify(teams) ? previous : teams
        );
      } catch (error) {
        if (active) console.error('Finalist data refresh failed:', error);
      }
    };
    const refreshRecords = async () => {
      try {
        const records = await fetchAdminPortalRecords();
        if (active) setSharedRecords((previous) =>
          JSON.stringify(previous) === JSON.stringify(records) ? previous : records
        );
      } catch (error) {
        if (active) console.error('Shared portal records refresh failed:', error);
      }
    };

    // Load the requested team's profile independently of operational portal
    // records so slow unrelated modules cannot delay the team details screen.
    void refreshTeams();
    void refreshRecords();

    const unsubscribeTeams = subscribeSupabaseChanges(
      SUPABASE_URL, SUPABASE_KEY, ['finalist_teams', 'finalist_members'], () => void refreshTeams()
    );
    const unsubscribeRecords = subscribeSupabaseChanges(
      SUPABASE_URL, SUPABASE_KEY, ['admin_records'], () => void refreshRecords()
    );
    const interval = window.setInterval(() => {
      void refreshTeams();
      void refreshRecords();
    }, 60000);
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void refreshTeams();
        void refreshRecords();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      active = false;
      unsubscribeTeams();
      unsubscribeRecords();
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [initialTeamSlug]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(portalState));
    } catch {
      // Ignore storage quota errors in restricted frames
    }
  }, [portalState]);


  // Supabase admin_records is the shared source for all operational modules.
  const sharedTimeline = useMemo(
    () =>
      sharedRecords.__initializedModules?.includes('timeline')
        ? Array.isArray(sharedRecords.timeline)
          ? sharedRecords.timeline
          : []
        : DEFAULT_TIMELINE,
    [sharedRecords.timeline, sharedRecords.__initializedModules]
  );
  const sharedAnnouncements = useMemo(
    () =>
      sharedRecords.__initializedModules?.includes('announcements')
        ? (Array.isArray(sharedRecords.announcements) ? sharedRecords.announcements : []).map((item: any) => ({
            id: item.id,
            title: item.title,
            category: item.category,
            timestamp: item.timestampLabel || item.timestamp || '',
            priority: item.priority,
            author: item.author,
            body: item.body,
            actionNote: item.actionNote,
          }))
        : DEFAULT_ANNOUNCEMENTS,
    [sharedRecords.announcements, sharedRecords.__initializedModules]
  );
  const sharedEventConfig = useMemo(
    () => ({
      ...DEFAULT_EVENT_CONFIG,
      ...(Array.isArray(sharedRecords.eventConfig) ? sharedRecords.eventConfig[0] || {} : {}),
    }),
    [sharedRecords.eventConfig]
  );
  const sharedJudges = useMemo(
    () =>
      (Array.isArray(sharedRecords.people) ? sharedRecords.people : [])
        .filter((person: any) => person?.directoryType === 'Judge')
        .map((person: any) => ({
          id: person.id,
          seatCode: person.code,
          name: person.name,
          designation: person.roleTitle,
          department: [person.department, person.category].filter(Boolean).join(' · '),
          college: person.college,
          phone: person.phone,
          email: person.email,
        })),
    [sharedRecords.people]
  );
  const sharedOrganisingTeam = useMemo<OrganisingMember[]>(
    () =>
      (Array.isArray(sharedRecords.people) ? sharedRecords.people : [])
        .filter(
          (person: any) =>
            person?.directoryType === 'Faculty' || person?.directoryType === 'Organising Team'
        )
        .map((person: any) => ({
          id: String(person.id ?? ''),
          name: String(person.name ?? ''),
          role: String(person.roleTitle ?? person.role ?? ''),
          group: (person.directoryType === 'Faculty' ? 'Faculty' : 'Organising Team') as
            | 'Faculty'
            | 'Organising Team',
          photoSrc: typeof person.photoSrc === 'string' ? person.photoSrc : undefined,
        })),
    [sharedRecords.people]
  );
  const activeTeam: ParticipantTeam | null = useMemo(() => {
    if (portalState.activeProfileKey === 'empty-demo') return null;
    return (
      portalState.teams.find((t) => t.profileKey === portalState.activeProfileKey) ??
      portalState.teams[0] ??
      null
    );
  }, [portalState.activeProfileKey, portalState.teams]);

  // Individual finalist URLs use the original Team Details design,
  // selecting their own record. The homepage continues to use SAMPLE_TEAMS.
  const finalistProfileTeam = useMemo(() => {
    if (!initialTeamSlug) return null;
    const normalizeRouteKey = (value: string) =>
      value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const requestedKey = normalizeRouteKey(initialTeamSlug);
    return finalistTeams.find((team) =>
      [team.profileKey, team.teamName, team.teamId, team.registrationId]
        .filter(Boolean)
        .some((value) => normalizeRouteKey(String(value)) === requestedKey)
    ) ?? null;
  }, [finalistTeams, initialTeamSlug]);
  const displayedTeam = isIndividualProfile ? finalistProfileTeam : activeTeam;

  useEffect(() => {
    let active = true;
    if (!isIndividualProfile || !displayedTeam?.profileKey) {
      setParticipantCoupons([]);
      setCouponLoading(false);
      setCouponError('');
      return;
    }
    const refreshCoupons = async () => {
      try {
        const response = await fetch(SUPABASE_URL + '/functions/v1/ignite-food-coupons', {
          method: 'POST',
          headers: { apikey: SUPABASE_KEY, Authorization: 'Bearer ' + SUPABASE_KEY, 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'participant-coupons', teamSlug: displayedTeam.profileKey }),
          cache: 'no-store',
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || 'Could not load lunch coupons.');
        if (active) {
          setParticipantCoupons(Array.isArray(result.coupons) ? result.coupons : []);
          setCouponError('');
        }
      } catch (error) {
        if (active) setCouponError(error instanceof Error ? error.message : 'Could not load lunch coupons.');
      } finally {
        if (active) setCouponLoading(false);
      }
    };
    setCouponLoading(true);
    setCouponError('');
    void refreshCoupons();
    // A privacy-safe signal table broadcasts only that this team's coupon state
    // changed; the signed Edge Function remains the only source of coupon details.
    const unsubscribeCoupons = subscribeSupabaseChanges(
      SUPABASE_URL,
      SUPABASE_KEY,
      ['coupon_status_signals'],
      () => void refreshCoupons(),
    );
    const fallback = window.setInterval(() => void refreshCoupons(), 15000);
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') void refreshCoupons();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      active = false;
      unsubscribeCoupons();
      window.clearInterval(fallback);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [isIndividualProfile, displayedTeam?.profileKey]);

  const coupons = useMemo(() => {
    if (!displayedTeam) return [];
    if (sharedRecords.__initializedModules?.includes('foodCoupons')) {
      const couponRows = Array.isArray(sharedRecords.foodCoupons) ? sharedRecords.foodCoupons : [];
      const teamIdLower = (displayedTeam.teamId ?? '').toLowerCase();
      const regIdLower = (displayedTeam.registrationId ?? '').toLowerCase();
      const teamNameLower = (displayedTeam.teamName ?? '').toLowerCase();
      return couponRows
        .filter(
          (coupon: any) =>
            (teamIdLower && coupon?.teamId?.toLowerCase() === teamIdLower) ||
            (regIdLower && coupon?.teamId?.toLowerCase() === regIdLower) ||
            (teamNameLower && coupon?.teamName?.toLowerCase() === teamNameLower)
        )
        .map((coupon: any) => ({
          ...coupon,
          mealCategory: coupon.mealCategory || 'Finalist Lunch',
          status: coupon.status || 'Available',
        }));
    }
    return buildCouponsForTeam(displayedTeam).map((coupon) => {
      const redeemedAt = portalState.redeemedCoupons[coupon.id];
      return {
        ...coupon,
        ...(redeemedAt ? { status: 'Redeemed' as const, redeemedAt } : {}),
      };
    });
  }, [displayedTeam, portalState.redeemedCoupons, sharedRecords.foodCoupons, sharedRecords.__initializedModules]);

  const sharedPitchingSlots = useMemo(() => {
    if (!displayedTeam) return [];
    const rows = Array.isArray(sharedRecords.pitchingSlots) ? sharedRecords.pitchingSlots : [];
    const teamIdLower = (displayedTeam.teamId ?? '').toLowerCase();
    const regIdLower = (displayedTeam.registrationId ?? '').toLowerCase();
    const teamNameLower = (displayedTeam.teamName ?? '').toLowerCase();
    return rows.filter(
      (slot: any) =>
        (teamIdLower && slot?.teamId?.toLowerCase() === teamIdLower) ||
        (regIdLower && slot?.teamId?.toLowerCase() === regIdLower) ||
        (teamNameLower && slot?.teamLabel?.toLowerCase() === teamNameLower)
    );
  }, [displayedTeam, sharedRecords.pitchingSlots]);

  const assignedVolunteers = useMemo(() => {
    if (!displayedTeam) return [];
    const track = String(displayedTeam.track || '');
    const trackKey = (value: string) =>
      /\biot\b|internet of things|robotics|automation/i.test(value)
        ? 'iot'
        : /sustainab|green|environment/i.test(value)
          ? 'sustainable'
          : /\bai\b|artificial intelligence|machine learning|agentic/i.test(value)
            ? 'ai'
            : '';
    const currentTrackKey = trackKey(track);
    const teamKeys = [
      displayedTeam.teamId,
      displayedTeam.registrationId,
      displayedTeam.teamName,
    ].map((value) => String(value || '').trim().toLowerCase()).filter(Boolean);
    const assignedVolunteerKey = String(displayedTeam.assignedVolunteerId || '').trim().toLowerCase();
    const people = Array.isArray(sharedRecords.people) ? sharedRecords.people : [];

    return people
      .filter((person: any) => {
        if (person?.directoryType !== 'Volunteer') return false;
        const assignedId = String(person.assignedTeamId || '').trim().toLowerCase();
        const assignedName = String(person.assignedTeamName || '').trim().toLowerCase();
        const hasAssignment = Boolean(assignedId || assignedName);
        const assignedHere = teamKeys.some((key) => key === assignedId || key === assignedName);
        const isAssignedVolunteer = Boolean(assignedVolunteerKey) && [person?.code, person?.name, person?.id].some((value: unknown) => String(value || '').trim().toLowerCase() === assignedVolunteerKey);
        if (hasAssignment && !assignedHere && !isAssignedVolunteer) return false;
        const volunteerTrackKey = trackKey(String(person.category || person.roleTitle || ''));
        return assignedHere || isAssignedVolunteer || (Boolean(currentTrackKey) && volunteerTrackKey === currentTrackKey);
      })
      .sort((a: any, b: any) => Number(Boolean(b.priority)) - Number(Boolean(a.priority)) || String(a.name || '').localeCompare(String(b.name || '')))
      .map((person: any) => ({
        id: String(person.id || person.code || person.name || 'volunteer'),
        volunteerId: String(person.code || ''),
        name: String(person.name || ''),
        assignedTeamId: String(person.assignedTeamId || ''),
        assignedTeamName: String(person.assignedTeamName || ''),
        college: String(person.college || ''),
        department: String(person.department || ''),
        contactPhone: String(person.phone || ''),
        contactEmail: String(person.email || ''),
        linkedin: String(person.linkedin || ''),
        stationLocation: String(person.location || ''),
        roleTitle: String(person.roleTitle || person.category || 'Track Volunteer'),
        shiftWindow: String(person.shiftWindow || ''),
      }));
  }, [displayedTeam, sharedRecords.people]);


  const tunnelItems: CorridorItem[] = useMemo(
    () =>
      CORRIDOR_SECTIONS.map((sec) => {
        const theme = TUNNEL_BOX_THEMES[sec.id];
        return {
          id: sec.id,
          title: sec.title,
          shortTitle: sec.shortTitle,
          color: theme.accent,
          bgPrimary: theme.bgPrimary,
          bgSecondary: theme.bgSecondary,
          textColor: theme.text,
          imageSrc: sec.image,
        };
      }),
    []
  );

  const openSectionId: SectionId | null =
    exploringIndex !== null ? CORRIDOR_SECTIONS[exploringIndex]?.id ?? null : null;
  const activeSectionMeta =
    exploringIndex !== null ? CORRIDOR_SECTIONS[exploringIndex] ?? null : null;

  const activeHeaderSectionId: SectionId | null =
    openSectionId ?? CORRIDOR_SECTIONS[activeTunnelIndex]?.id ?? null;

  const handleOpenSectionById = (sectionId: SectionId) => {
    const idx = CORRIDOR_SECTIONS.findIndex((s) => s.id === sectionId);
    if (idx >= 0) {
      setExploringIndex(idx);
      corridorRef.current?.goToSection(idx);
    }
  };

  const handleHeaderSelectSection = (sectionId: SectionId) => {
    const idx = CORRIDOR_SECTIONS.findIndex((s) => s.id === sectionId);
    if (idx < 0) return;

    if (exploringIndex !== null) {
      setExploringIndex(idx);
      corridorRef.current?.goToSection(idx);
    } else {
      corridorRef.current?.goToSection(idx);
    }
  };

  const handleCloseDetails = () => {
    setExploringIndex(null);
  };

  return (
    <SpiderCursor className="relative h-dvh w-screen overflow-hidden bg-[#050606] text-[#DBD8CC]">
      {/* UNIFIED IGNITE 2.0 FORMAL PORTAL HEADER (Hidden in Explore so users return to tunnel to switch sections) */}
      {entered && !showIntro && exploringIndex === null && (
        <PortalHeader
          sections={CORRIDOR_SECTIONS}
          activeSectionId={activeHeaderSectionId}
          isAtEntry={isAtTunnelEntry}
          isExploring={false}
          announcements={sharedAnnouncements}
          audioActive={audioActive}
          onToggleAudio={handleToggleAudio}
          onGoHome={handleGoHome}
          onSelectSection={handleHeaderSelectSection}
          onReplayIntro={handleReplayIntro}
          showReplay={showTunnelReplay}
        />
      )}

      {/* FULL-PAGE RADIANT DOOMSDAY WAVE-MOTION TUNNEL + SIDE-MOUNTED ORGANISERS + OPAQUE SECTION SQUARES */}
      <GalleryCorridor
        ref={corridorRef}
        className="h-full w-full"
        items={tunnelItems}
        entered={entered}
        heroVisible={false}
        onExploreSection={(idx) => setExploringIndex(idx)}
        isExploring={exploringIndex !== null}
        onActiveIndexChange={setActiveTunnelIndex}
        onAtEntryChange={setIsAtTunnelEntry}
        onShowReplayChange={setShowTunnelReplay}
        disableKeyboard={showIntro}
      />

      {/* CLOSED TUNNEL FRONT COVER: Smoothly glides off like paper when user clicks YES */}
      <TunnelEntranceGate
        isOpen={entered}
        isReady={!showIntro}
        onEnter={handleEnterGate}
        onReplayIntro={handleReplayIntro}
        audioActive={audioActive}
        onToggleAudio={handleToggleAudio}
      />

      {/* INTRO VIDEO AT THE BEGINNING OF THE WEBSITE (Desktop Full-Screen & Mobile 16:9) */}
      <IntroVideoPlayer
        isVisible={showIntro}
        preferUnmuted={introReplayMode}
        onComplete={handleIntroComplete}
      />

      {/* LOOPING WEBSITE THEME AUDIO CONTROLLER */}
      <BackgroundAudio
        ref={audioControllerRef}
        isSuspended={showIntro}
        onActiveChange={setAudioActive}
      />

      {/* SECTION DETAILS OVERLAY: Opens strictly after clicking EXPLORE on any centered square */}
      <SectionOverlay
        activeSection={activeSectionMeta}
        allSections={CORRIDOR_SECTIONS}
        onClose={handleCloseDetails}
        onNavigateSection={handleOpenSectionById}
      >
        {openSectionId === 'participant-details' && (
          <ParticipantDetailsSection team={displayedTeam} allTeams={finalistTeams} />
        )}
        {openSectionId === 'event-timeline' && (
          <EventTimelineSection
            events={sharedTimeline}
            eventConfig={sharedEventConfig}
          />
        )}
        {openSectionId === 'food-coupons' && (
          <FoodCouponsSection
            team={displayedTeam}
            coupons={coupons}
            participantCoupons={isIndividualProfile ? participantCoupons : undefined}
            couponsLoading={couponLoading}
            couponError={couponError}
          />
        )}
        {openSectionId === 'pitching-slots' && (
          <PitchingSlotsSection
            team={displayedTeam}
            slots={
              sharedRecords.__initializedModules?.includes('pitchingSlots')
                ? sharedPitchingSlots
                : displayedTeam
                  ? buildPitchingQueueForTeam(displayedTeam)
                  : []
            }
          />
        )}
        {openSectionId === 'judges-panel' && (
          <JudgesPanelSection
            judges={
              sharedRecords.__initializedModules?.includes('people') && sharedJudges.length > 0
                ? sharedJudges
                : JUDGES_PANEL
            }
          />
        )}
        {openSectionId === 'help-desk' && (
          <HelpDeskSection
            organisingTeam={
              sharedRecords.__initializedModules?.includes('people') &&
              sharedOrganisingTeam.length > 0
                ? sharedOrganisingTeam
                : ORGANISING_TEAM
            }
          />
        )}
        {openSectionId === 'assigned-volunteers' && (
          <AssignedVolunteersSection
            team={displayedTeam}
            volunteers={assignedVolunteers}
          />
        )}
        {openSectionId === 'view-participants' && (
          <ViewParticipantsSection teams={finalistTeams} />
        )}
      </SectionOverlay>
    </SpiderCursor>
  );
}

export default function App() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  // Keep the database-backed team directory at the collection routes.
  if (path === '/finalist' || path === '/finalists') {
    return <FinalistsDirectory />;
  }

  // Restore the original immersive video + tunnel experience for each team.
  // PortalApp resolves this slug against the live Supabase finalist records,
  // while preserving the original website frontend and section interactions.
  const profileMatch = path.match(/^\/finalists?\/([^/]+)$/);
  if (profileMatch) {
    return <PortalApp initialTeamSlug={decodeURIComponent(profileMatch[1])} />;
  }

  // The main website always opens with its original intro video and tunnel.
  return <PortalApp />;
}