import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiClient, getErrorMessage } from '@/shared/api/client';
import { useAuth } from '@/modules/authentication/context/AuthContext';
import { ActivityDetail, JoinRequest } from '@/shared/types/activity';
import { ReportModal } from '@/modules/safety/components/ReportModal';
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  ShieldCheck,
  ShieldAlert,
  AlertCircle,
  CheckCircle2,
  XCircle,
  ArrowLeft,
  Sparkles,
  Send,
  Loader2,
  Trash2,
  LogOut,
  UserCheck,
  Route,
} from 'lucide-react';
import { AvatarRing } from '@/shared/components/AvatarRing';
import { categoryCover } from '@/shared/utils/categoryCover';
import { CategoryIcon } from '@/shared/components/CategoryIcon';

interface ParsedItineraryStop {
  step: number;
  time: string;
  name: string;
  note: string;
}

const parseItinerary = (
  description: string
): { cleanDescription: string; stops: ParsedItineraryStop[] } => {
  const marker = '🗺️ Outing Itinerary:';
  const idx = description.indexOf(marker);
  if (idx === -1) {
    return { cleanDescription: description, stops: [] };
  }

  const cleanDescription = description.substring(0, idx).trim();
  const itinerarySection = description.substring(idx + marker.length);
  const lines = itinerarySection
    .split('\n')
    .filter((l) => l.trim().startsWith('📍'));

  const stops: ParsedItineraryStop[] = lines.map((line, i) => {
    const timeMatch = line.match(/\((.*?)\):/);
    const time = timeMatch ? timeMatch[1] : '';
    const withoutPrefix = line.replace(/📍\s*Stop\s*\d+\s*\(.*?\):\s*/, '').trim();
    const parts = withoutPrefix.split('—');
    return {
      step: i + 1,
      time,
      name: parts[0]?.trim() || '',
      note: parts[1]?.trim() || '',
    };
  });

  return { cleanDescription, stops };
};

export const ActivityDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { isAuthenticated } = useAuth();

  // Modals & form state
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const [joinNote, setJoinNote] = useState('');
  const [isRequestsModalOpen, setIsRequestsModalOpen] = useState(false);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  // 1. Fetch Activity Details
  const {
    data: activity,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery<ActivityDetail>({
    queryKey: ['activity-detail', id],
    queryFn: async () => {
      const res = await apiClient.get<ActivityDetail>(`/activities/${id}`);
      return res.data;
    },
    enabled: !!id,
  });

  // 2. Fetch Join Requests (Host only)
  const isHost = activity?.viewer_status === 'HOST';
  const { data: requests, refetch: refetchRequests } = useQuery<JoinRequest[]>({
    queryKey: ['activity-requests', id],
    queryFn: async () => {
      const res = await apiClient.get<JoinRequest[]>(`/activities/${id}/requests`);
      return res.data;
    },
    enabled: !!id && isHost,
  });

  // 3. Submit Join Request Mutation
  const joinMutation = useMutation({
    mutationFn: async (note: string) => {
      const res = await apiClient.post(`/activities/${id}/requests`, {
        note: note.trim() || undefined,
      });
      return res.data;
    },
    onSuccess: () => {
      setIsJoinModalOpen(false);
      setJoinNote('');
      setActionSuccess('Your request to join has been submitted! The host will review your request.');
      refetch();
    },
    onError: (err) => {
      setActionError(getErrorMessage(err));
    },
  });

  // 4. Host Review Decision Mutation
  const decisionMutation = useMutation({
    mutationFn: async ({ requestId, action }: { requestId: string; action: 'ACCEPT' | 'REJECT' }) => {
      const res = await apiClient.post(`/activities/${id}/requests/${requestId}/decision`, {
        action,
      });
      return res.data;
    },
    onSuccess: (_, variables) => {
      refetch();
      refetchRequests();
      setActionSuccess(`Request ${variables.action === 'ACCEPT' ? 'approved' : 'declined'} successfully.`);
    },
    onError: (err) => {
      setActionError(getErrorMessage(err));
    },
  });

  // 5. Leave Outing Mutation
  const leaveMutation = useMutation({
    mutationFn: async () => {
      await apiClient.post(`/activities/${id}/leave`);
    },
    onSuccess: () => {
      setActionSuccess('You have left this outing.');
      refetch();
    },
    onError: (err) => {
      setActionError(getErrorMessage(err));
    },
  });

  // 6. Cancel Outing Mutation
  const cancelMutation = useMutation({
    mutationFn: async () => {
      await apiClient.post(`/activities/${id}/cancel`);
    },
    onSuccess: () => {
      setActionSuccess('This activity has been cancelled.');
      refetch();
    },
    onError: (err) => {
      setActionError(getErrorMessage(err));
    },
  });

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 space-y-4">
        <Loader2 className="h-8 w-8 text-[#0095F6] animate-spin" />
        <p className="text-sm text-ink-3 font-medium">Loading activity details...</p>
      </div>
    );
  }

  if (isError || !activity) {
    return (
      <div className="max-w-lg mx-auto py-16 text-center space-y-4">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <AlertCircle className="h-7 w-7" />
        </div>
        <h2 className="text-xl font-bold text-ink">Activity Not Found</h2>
        <p className="text-xs text-ink-3">{getErrorMessage(error)}</p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-slate-800 transition"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Discovery Board
        </Link>
      </div>
    );
  }

  const formatSchedule = (startStr: string, endStr: string) => {
    const s = new Date(startStr);
    const e = new Date(endStr);
    const dateFormatted = s.toLocaleDateString(undefined, {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    const startTimeStr = s.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
    const endTimeStr = e.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
    return { dateFormatted, timeRange: `${startTimeStr} – ${endTimeStr}` };
  };

  const schedule = formatSchedule(activity.start_time, activity.end_time);
  const pendingRequestsCount = requests?.filter((r) => r.status === 'PENDING').length || 0;

  return (
    <div className="space-y-8 pb-16">
      {/* Back Link */}
      <div>
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-bold text-ink-3 hover:text-ink-2 transition"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Outings
        </Link>
      </div>

      {/* Notifications */}
      {actionSuccess && (
        <div className="rounded-2xl bg-surface-3 border border-[#0095F6]/30 p-4 text-xs font-semibold text-ink flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[#0095F6] shrink-0" />
            <span>{actionSuccess}</span>
          </div>
          <button onClick={() => setActionSuccess(null)} className="text-[#0095F6] hover:text-[#1877F2]">
            &times;
          </button>
        </div>
      )}

      {actionError && (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 text-xs font-semibold text-rose-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
            <span>{actionError}</span>
          </div>
          <button onClick={() => setActionError(null)} className="text-rose-700 hover:text-rose-900">
            &times;
          </button>
        </div>
      )}

      {/* Main Activity Header Card */}
      <div className="overflow-hidden rounded-3xl border border-line bg-surface shadow-soft">
        <div className={`relative h-28 sm:h-36 ${categoryCover(activity.category.slug)}`}>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(255,255,255,0.35),transparent_50%)]" />
          <span className="absolute bottom-3 right-5 select-none text-3xl sm:text-5xl font-black tracking-tight text-white/30">
            {activity.category.name}
          </span>
        </div>
        <div className="p-6 sm:p-10 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="rounded-xl bg-surface-3 px-3 py-1 text-xs font-bold text-ink-2">
              <CategoryIcon icon={activity.category.icon} /> {activity.category.name}
            </span>
            <span
              className={`rounded-xl px-3 py-1 text-xs font-bold ${
                activity.status === 'PUBLISHED'
                  ? 'bg-surface-3 text-[#0095F6] border border-[#0095F6]/30'
                  : activity.status === 'FULL'
                  ? 'bg-amber-50 text-amber-700 border border-amber-200'
                  : 'bg-rose-50 text-rose-700 border border-rose-200'
              }`}
            >
              {activity.status === 'PUBLISHED' ? 'Open for Companions' : activity.status}
            </span>
          </div>

          {/* City Badge */}
          <div className="flex items-center gap-1.5 text-xs font-bold text-ink-3">
            <MapPin className="h-4 w-4 text-[#0095F6]" />
            <span>{activity.city}</span>
          </div>
        </div>

        {/* Title & Description with Itinerary parsing */}
        {(() => {
          const { cleanDescription, stops } = parseItinerary(activity.description);
          return (
            <div className="space-y-4">
              <div className="space-y-3">
                <h1 className="text-2xl sm:text-4xl font-extrabold text-ink leading-tight">
                  {activity.title}
                </h1>
                <p className="text-sm sm:text-base text-ink-3 leading-relaxed whitespace-pre-line">
                  {cleanDescription}
                </p>
              </div>

              {/* Multi-Stop Itinerary Timeline */}
              {stops.length > 0 && (
                <div className="rounded-2xl border border-[#0095F6]/20 bg-surface-2 p-5 shadow-xs space-y-4">
                  <div className="flex items-center justify-between border-b border-[#0095F6]/15 pb-3">
                    <div className="flex items-center gap-2">
                      <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0095F6] text-white shadow-xs">
                        <Route className="h-4 w-4" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-ink">
                          Planned Outing Itinerary ({stops.length} Stops)
                        </h3>
                        <p className="text-[11px] text-ink-3">
                          Route planned by host with estimated arrival times
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="relative pl-6 space-y-4 before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-[#0095F6]/30">
                    {stops.map((stop) => (
                      <div key={stop.step} className="relative flex items-start gap-3 group">
                        <span className="absolute -left-6 flex h-5 w-5 items-center justify-center rounded-full bg-[#0095F6] text-white text-[10px] font-bold ring-4 ring-white shadow-xs">
                          {stop.step}
                        </span>
                        <div className="flex-1 bg-surface/80 rounded-xl border border-line p-3 shadow-2xs space-y-1">
                          <div className="flex items-center justify-between flex-wrap gap-1">
                            <span className="text-xs font-bold text-ink flex items-center gap-1.5">
                              <MapPin className="h-3.5 w-3.5 text-[#0095F6] shrink-0" />
                              {stop.name}
                            </span>
                            {stop.time && (
                              <span className="inline-flex items-center gap-1 rounded-md bg-surface-3 px-2 py-0.5 text-[10px] font-bold text-[#0095F6]">
                                <Clock className="h-3 w-3" />
                                {stop.time}
                              </span>
                            )}
                          </div>
                          {stop.note && (
                            <p className="text-xs text-ink-3 leading-relaxed">
                              {stop.note}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })()}

        {/* Public Landmark Safety Banner */}
        <div className="rounded-2xl bg-surface-3/70 border border-[#0095F6]/30 p-4 flex items-start gap-3.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0095F6] text-white shadow-sm">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <p className="text-xs font-bold text-ink flex items-center gap-1.5">
              <span>Verified Public Meeting Landmark:</span>
              <span className="underline decoration-[#0095F6]/40">{activity.location_landmark}</span>
            </p>
            <p className="text-[11px] text-ink-3 leading-relaxed">
              For mutual safety, all MELO meetups are anchored at public landmarks. Never agree to meet at private residences or secluded locations.
            </p>
          </div>
        </div>

        {/* Schedule & Capacity Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
          <div className="rounded-2xl border border-line bg-surface-2/80 p-4 space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-ink-3">
              <Calendar className="h-4 w-4 text-[#0095F6]" />
              <span>Date</span>
            </div>
            <p className="text-sm font-bold text-ink">{schedule.dateFormatted}</p>
          </div>

          <div className="rounded-2xl border border-line bg-surface-2/80 p-4 space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-ink-3">
              <Clock className="h-4 w-4 text-[#0095F6]" />
              <span>Time</span>
            </div>
            <p className="text-sm font-bold text-ink">{schedule.timeRange}</p>
          </div>

          <div className="rounded-2xl border border-line bg-surface-2/80 p-4 space-y-1 sm:col-span-2 lg:col-span-1">
            <div className="flex items-center justify-between text-xs font-semibold text-ink-3">
              <span className="flex items-center gap-2">
                <Users className="h-4 w-4 text-[#0095F6]" />
                <span>Group Size</span>
              </span>
              <span className="font-bold text-ink-2">
                {activity.participant_count} / {activity.max_participants} Confirmed
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-surface-3 mt-2">
              <div
                className="h-full bg-[linear-gradient(45deg,#FEDA75,#FA7E1E,#D62976,#962FBF,#4F5BD5)] transition-all duration-300"
                style={{
                  width: `${Math.min(100, (activity.participant_count / activity.max_participants) * 100)}%`,
                }}
              />
            </div>
          </div>
        </div>
      </div>
      </div>

      {/* Grid Layout: Participants & Host vs Rules & Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column (2 Cols): Attendees and Guidelines */}
        <div className="lg:col-span-2 space-y-8">
          {/* Confirmed Roster */}
          <div className="rounded-3xl border border-line/90 bg-surface p-6 sm:p-8 shadow-soft space-y-6">
            <div className="flex items-center justify-between border-b border-line pb-4">
              <div>
                <h3 className="text-lg font-bold text-ink flex items-center gap-2">
                  <UserCheck className="h-5 w-5 text-[#0095F6]" />
                  Confirmed Participants ({activity.participants.length})
                </h3>
                <p className="text-xs text-ink-3 mt-0.5">
                  Companions attending this outing
                </p>
              </div>
              <span className="rounded-full bg-surface-3 px-3 py-1 text-xs font-bold text-[#0095F6]">
                {activity.spots_left} spot{activity.spots_left === 1 ? '' : 's'} remaining
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {activity.participants.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center gap-3 rounded-2xl border border-line bg-surface-2/70 p-3.5 transition hover:bg-surface-2"
                >
                  <AvatarRing>
<div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0095F6] text-sm font-black text-white">
                    {p.avatar_url ? (
                      <img src={p.avatar_url} alt={p.display_name} className="h-full w-full rounded-full object-cover" />
                    ) : (
                      p.display_name.charAt(0).toUpperCase()
                    )}
                  </div>
</AvatarRing>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <p className="text-xs font-bold text-ink truncate">{p.display_name}</p>
                      {p.role === 'HOST' && (
                        <span className="rounded-md bg-surface-3 px-1.5 py-0.5 text-[10px] font-bold text-[#0095F6]">
                          Host
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-ink-4 truncate">
                      {p.general_location || 'Community Member'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Guidelines & Rules */}
          <div className="rounded-3xl border border-line/90 bg-surface p-6 sm:p-8 shadow-soft space-y-4">
            <h3 className="text-lg font-bold text-ink">Outing Guidelines &amp; Expectations</h3>
            <p className="text-xs text-ink-3 leading-relaxed whitespace-pre-line">
              {activity.rules ||
                '1. Arrive on time at the designated public landmark.\n2. Respect all attendees — MELO is strictly for platonic friendship and shared experiences.\n3. Keep group communication transparent.'}
            </p>
          </div>
        </div>

        {/* Right Column (1 Col): Host Profile & Action Center */}
        <div className="space-y-6">
          {/* Organizer Card */}
          <div className="rounded-3xl border border-line/90 bg-surface p-6 shadow-soft space-y-4">
            <span className="text-[11px] font-bold uppercase tracking-wider text-ink-4">
              Activity Organizer
            </span>

            <div className="flex items-center gap-3.5">
              <AvatarRing>
<div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#0095F6] text-lg font-black text-white">
                {activity.host.avatar_url ? (
                  <img
                    src={activity.host.avatar_url}
                    alt={activity.host.display_name}
                    className="h-full w-full rounded-full object-cover"
                  />
                ) : (
                  activity.host.display_name.charAt(0).toUpperCase()
                )}
              </div>
</AvatarRing>
              <div>
                <p className="text-sm font-bold text-ink">{activity.host.display_name}</p>
                <p className="text-xs text-ink-3">
                  {activity.host.general_location}
                  {activity.host.age ? ` • ${activity.host.age} yrs` : ''}
                </p>
                <span className="inline-block mt-1 rounded-md bg-surface-3 px-2 py-0.5 text-[10px] font-bold text-[#0095F6]">
                  Verified Host
                </span>
              </div>
            </div>

            {activity.host.bio && (
              <p className="text-xs text-ink-3 italic border-t border-line pt-3">
                "{activity.host.bio}"
              </p>
            )}
          </div>

          {/* Viewer Interactive Action Box */}
          <div className="rounded-3xl border border-line/90 bg-surface p-6 shadow-soft space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-ink-4">
              Your Participation Status
            </h4>

            {isHost ? (
              <div className="space-y-3">
                <div className="rounded-2xl bg-[#121212] text-white p-4 space-y-1 shadow-md">
                  <p className="text-xs font-bold flex items-center gap-1.5 text-[#FF3040]">
                    <Sparkles className="h-4 w-4 text-[#FF3040]" />
                    You are the Host
                  </p>
                  <p className="text-[11px] text-[#EFEFEF]">
                    Review join requests and manage your participants.
                  </p>
                </div>

                <button
                  onClick={() => setIsRequestsModalOpen(true)}
                  className="w-full flex items-center justify-between rounded-2xl bg-[#0095F6] px-4 py-3 text-xs font-bold text-white shadow-md hover:bg-[#1877F2] transition"
                >
                  <span>Review Join Requests</span>
                  <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-extrabold">
                    {pendingRequestsCount} pending
                  </span>
                </button>

                {activity.status !== 'CANCELLED' && (
                  <button
                    onClick={() => {
                      if (window.confirm('Are you sure you want to cancel this activity? All participants will be notified.')) {
                        cancelMutation.mutate();
                      }
                    }}
                    disabled={cancelMutation.isPending}
                    className="w-full flex items-center justify-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-700 hover:bg-rose-100 transition"
                  >
                    <Trash2 className="h-4 w-4" />
                    Cancel Activity
                  </button>
                )}
              </div>
            ) : activity.viewer_status === 'MEMBER' ? (
              <div className="space-y-3">
                <div className="rounded-2xl bg-surface-3 border border-[#0095F6]/30 p-4 space-y-1 text-ink">
                  <p className="text-xs font-bold flex items-center gap-1.5 text-[#0095F6]">
                    <CheckCircle2 className="h-4 w-4 text-[#0095F6]" />
                    Confirmed Companion
                  </p>
                  <p className="text-[11px] text-ink-3">
                    You are attending this activity. Meet at the designated landmark on time!
                  </p>
                </div>

                <button
                  onClick={() => {
                    if (window.confirm('Are you sure you want to leave this activity? Your spot will be released.')) {
                      leaveMutation.mutate();
                    }
                  }}
                  disabled={leaveMutation.isPending}
                  className="w-full flex items-center justify-center gap-2 rounded-2xl border border-line-strong bg-surface px-4 py-2.5 text-xs font-bold text-ink-2 hover:bg-surface-2 transition"
                >
                  <LogOut className="h-4 w-4 text-ink-3" />
                  Leave Outing
                </button>
              </div>
            ) : activity.viewer_status === 'PENDING_REQUEST' ? (
              <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 space-y-1 text-amber-900">
                <p className="text-xs font-bold flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-amber-600" />
                  Request Pending Review
                </p>
                <p className="text-[11px] text-amber-700">
                  Your request has been submitted to {activity.host.display_name}. You will be admitted once the host approves.
                </p>
              </div>
            ) : isAuthenticated ? (
              <div className="space-y-3">
                {activity.spots_left > 0 && activity.status === 'PUBLISHED' ? (
                  <button
                    onClick={() => setIsJoinModalOpen(true)}
                    className="w-full flex items-center justify-center gap-2 rounded-2xl bg-[#0095F6] px-5 py-3.5 text-xs font-bold text-white shadow-md hover:bg-[#1877F2] active:scale-95 transition"
                  >
                    <Send className="h-4 w-4" />
                    Request to Join ({activity.spots_left} spots left)
                  </button>
                ) : (
                  <button
                    disabled
                    className="w-full rounded-2xl bg-surface-3 px-5 py-3 text-xs font-bold text-ink-4 cursor-not-allowed"
                  >
                    Outing is Full
                  </button>
                )}
                <p className="text-[11px] text-ink-4 text-center">
                  The host will review your profile and greeting note before approving.
                </p>
              </div>
            ) : (
              <div className="space-y-3 text-center">
                <p className="text-xs text-ink-3">
                  Sign in or create a profile to request participation in this outing.
                </p>
                <Link
                  to="/login"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-slate-800 transition"
                >
                  Sign In to Join
                </Link>
              </div>
            )}
          </div>

          {/* Safety & Report Button */}
          <div className="text-center pt-2">
            <button
              onClick={() => setIsReportOpen(true)}
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-ink-4 hover:text-rose-600 transition"
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              <span>Report safety violation or dating attempt</span>
            </button>
          </div>
        </div>
      </div>

      {/* Join Request Modal */}
      {isJoinModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-surface p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h3 className="text-base font-bold text-ink">Request to Join Outing</h3>
              <button
                onClick={() => setIsJoinModalOpen(false)}
                className="text-ink-4 hover:text-ink-3 text-lg font-bold"
              >
                &times;
              </button>
            </div>

            <p className="text-xs text-ink-3">
              Send a polite note introducing yourself to <strong>{activity.host.display_name}</strong>. Explain why you'd like to participate!
            </p>

            <textarea
              rows={4}
              value={joinNote}
              onChange={(e) => setJoinNote(e.target.value)}
              placeholder="e.g. Hi! I love football and play regularly. Would love to join the 5-a-side friendly!"
              className="w-full rounded-2xl border border-line-strong p-3 text-xs placeholder:text-ink-4 focus:border-[#0095F6] focus:outline-none focus:ring-2 focus:ring-[#0095F6]/20"
            />

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsJoinModalOpen(false)}
                className="rounded-xl px-4 py-2 text-xs font-semibold text-ink-3 hover:bg-surface-3 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => joinMutation.mutate(joinNote)}
                disabled={joinMutation.isPending}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0095F6] px-5 py-2 text-xs font-bold text-white hover:bg-[#1877F2] transition"
              >
                {joinMutation.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Submit Request
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Host Review Join Requests Modal */}
      {isRequestsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl max-h-[85vh] flex flex-col rounded-3xl bg-surface shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-line p-6">
              <div>
                <h3 className="text-lg font-bold text-ink">Join Requests for this Outing</h3>
                <p className="text-xs text-ink-3 mt-0.5">
                  Approve compatible companions to admit them into the attendee list
                </p>
              </div>
              <button
                onClick={() => setIsRequestsModalOpen(false)}
                className="text-ink-4 hover:text-ink-3 text-xl font-bold"
              >
                &times;
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {!requests || requests.length === 0 ? (
                <div className="py-12 text-center text-ink-4 text-xs">
                  No join requests received yet.
                </div>
              ) : (
                requests.map((req) => (
                  <div
                    key={req.id}
                    className="rounded-2xl border border-line bg-surface-2/50 p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-sm font-bold text-white">
                          {req.requester.display_name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-ink">
                            {req.requester.display_name}{' '}
                            {req.requester.age ? `• ${req.requester.age} yrs` : ''}
                          </p>
                          <p className="text-[11px] text-ink-3">
                            {req.requester.general_location}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          req.status === 'PENDING'
                            ? 'bg-amber-100 text-amber-800'
                            : req.status === 'ACCEPTED'
                            ? 'bg-surface-3 text-[#0095F6]'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {req.status}
                      </span>
                    </div>

                    {req.note && (
                      <div className="rounded-xl bg-surface border border-line p-2.5 text-xs text-ink-2">
                        <span className="font-semibold text-ink">Note: </span>"{req.note}"
                      </div>
                    )}

                    {req.requester.interests && req.requester.interests.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {req.requester.interests.map((interest, idx) => (
                          <span
                            key={idx}
                            className="rounded-md bg-surface-3/80 px-2 py-0.5 text-[10px] font-medium text-ink-2"
                          >
                            {interest}
                          </span>
                        ))}
                      </div>
                    )}

                    {req.status === 'PENDING' && (
                      <div className="flex items-center justify-end gap-2 pt-1 border-t border-line/60">
                        <button
                          onClick={() =>
                            decisionMutation.mutate({
                              requestId: req.id,
                              action: 'REJECT',
                            })
                          }
                          disabled={decisionMutation.isPending}
                          className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-surface px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-50 transition"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Decline
                        </button>
                        <button
                          onClick={() =>
                            decisionMutation.mutate({
                              requestId: req.id,
                              action: 'ACCEPT',
                            })
                          }
                          disabled={decisionMutation.isPending}
                          className="inline-flex items-center gap-1 rounded-xl bg-[#0095F6] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#1877F2] transition"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Approve Companion
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Safety Report Modal */}
      <ReportModal
        isOpen={isReportOpen}
        onClose={() => setIsReportOpen(false)}
        reportedUserId={activity.host.id}
        activityId={activity.id}
        targetName={`"${activity.title}" (Host: ${activity.host.display_name})`}
      />
    </div>
  );
};
