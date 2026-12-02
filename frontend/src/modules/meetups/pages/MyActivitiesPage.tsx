import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/shared/api/client';
import { MyActivitiesOverview } from '@/shared/types/activity';
import {
  Calendar,
  Users,
  PlusCircle,
  Clock,
  Compass,
  MapPin,
  ArrowRight,
  Loader2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { CategoryIcon } from '@/shared/components/CategoryIcon';

export const MyActivitiesPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'hosting' | 'joined' | 'requests'>('hosting');

  const { data: overview, isLoading } = useQuery<MyActivitiesOverview>({
    queryKey: ['my-activities-overview'],
    queryFn: async () => {
      const res = await apiClient.get<MyActivitiesOverview>('/activities/my/overview');
      return res.data;
    },
  });

  const hostingList = overview?.hosting || [];
  const joinedList = overview?.joined || [];
  const requestsList = overview?.pending_requests || [];

  const formatSchedule = (dateStr: string) => {
    const d = new Date(dateStr);
    return `${d.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
    })} at ${d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}`;
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-line/80 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold text-ink">My Meetups &amp; Activities</h1>
          <p className="text-sm text-ink-3 mt-1">
            Track activities you are organizing, meetups you've joined, and your submitted participation requests.
          </p>
        </div>
        <Link
          to="/activities/create"
          className="inline-flex items-center gap-2 rounded-2xl bg-[#0095F6] px-4 py-2.5 text-xs font-bold text-white shadow-md hover:bg-[#1877F2] transition"
        >
          <PlusCircle className="h-4 w-4" />
          Host New Activity
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-line">
        <button
          onClick={() => setActiveTab('hosting')}
          className={`pb-3 px-3 text-xs font-bold border-b-2 transition ${
            activeTab === 'hosting'
              ? 'border-[#0095F6] text-[#0095F6]'
              : 'border-transparent text-ink-3 hover:text-ink-2'
          }`}
        >
          Hosting ({hostingList.length})
        </button>
        <button
          onClick={() => setActiveTab('joined')}
          className={`pb-3 px-3 text-xs font-bold border-b-2 transition ${
            activeTab === 'joined'
              ? 'border-[#0095F6] text-[#0095F6]'
              : 'border-transparent text-ink-3 hover:text-ink-2'
          }`}
        >
          Joined Outings ({joinedList.length})
        </button>
        <button
          onClick={() => setActiveTab('requests')}
          className={`pb-3 px-3 text-xs font-bold border-b-2 transition ${
            activeTab === 'requests'
              ? 'border-[#0095F6] text-[#0095F6]'
              : 'border-transparent text-ink-3 hover:text-ink-2'
          }`}
        >
          Submitted Requests ({requestsList.length})
        </button>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 space-y-3">
          <Loader2 className="h-8 w-8 text-[#0095F6] animate-spin" />
          <p className="text-xs text-ink-3 font-medium">Loading your activities...</p>
        </div>
      ) : activeTab === 'hosting' ? (
        hostingList.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {hostingList.map((act) => (
              <div
                key={act.id}
                className="flex flex-col justify-between rounded-3xl border border-line/90 bg-surface p-6 shadow-soft hover:shadow-glow transition space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="rounded-xl bg-surface-3 px-3 py-1 text-xs font-bold text-ink-2">
                      <CategoryIcon icon={act.category.icon} /> {act.category.name}
                    </span>
                    <span
                      className={`rounded-lg px-2.5 py-0.5 text-[10px] font-bold ${
                        act.status === 'PUBLISHED'
                          ? 'bg-surface-3 text-[#0095F6] border border-[#0095F6]/30'
                          : act.status === 'FULL'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      {act.status}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-ink leading-snug">{act.title}</h3>
                  <p className="text-xs text-ink-3 line-clamp-2">{act.description}</p>

                  <div className="rounded-xl bg-surface-2 border border-line p-2.5 text-xs text-ink-2 flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-[#0095F6] shrink-0" />
                    <span className="font-semibold text-ink">{act.city}:</span>
                    <span className="truncate text-ink-3">{act.location_landmark}</span>
                  </div>

                  <div className="flex items-center justify-between text-xs text-ink-3 pt-1">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-ink-4" />
                      {formatSchedule(act.start_time)}
                    </span>
                    <span className="font-semibold text-ink-2">
                      {act.participant_count} / {act.max_participants} Attending
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-line flex items-center justify-between">
                  <span className="rounded-md bg-surface-3 px-2 py-1 text-[11px] font-bold text-[#0095F6]">
                    Host Controls
                  </span>
                  <Link
                    to={`/activities/${act.id}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-[#0095F6] transition"
                  >
                    <span>Manage &amp; Review</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-line/80 bg-surface p-8 sm:p-14 text-center shadow-soft space-y-5">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-3 text-[#0095F6]">
              <Calendar className="h-8 w-8" />
            </div>
            <div className="max-w-md mx-auto space-y-2">
              <h3 className="text-lg font-bold text-ink">You Are Not Hosting Any Activities Yet</h3>
              <p className="text-xs text-ink-3 leading-relaxed">
                Have an outing in mind? Create an activity, set a public meeting spot, and vet interested companions who request to join.
              </p>
            </div>
            <div className="pt-2">
              <Link
                to="/activities/create"
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-slate-800 transition"
              >
                <PlusCircle className="h-4 w-4" />
                Create Your First Outing
              </Link>
            </div>
          </div>
        )
      ) : activeTab === 'joined' ? (
        joinedList.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {joinedList.map((act) => (
              <div
                key={act.id}
                className="flex flex-col justify-between rounded-3xl border border-line/90 bg-surface p-6 shadow-soft hover:shadow-glow transition space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="rounded-xl bg-surface-3 px-3 py-1 text-xs font-bold text-ink-2">
                      <CategoryIcon icon={act.category.icon} /> {act.category.name}
                    </span>
                    <span className="rounded-full bg-surface-3 px-2.5 py-0.5 text-[10px] font-bold text-[#0095F6] border border-[#0095F6]/30">
                      Confirmed Companion
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-ink leading-snug">{act.title}</h3>
                  <p className="text-xs text-ink-3 line-clamp-2">{act.description}</p>

                  <div className="rounded-xl bg-surface-2 border border-line p-2.5 text-xs text-ink-2 flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-[#0095F6] shrink-0" />
                    <span className="font-semibold text-ink">{act.city}:</span>
                    <span className="truncate text-ink-3">{act.location_landmark}</span>
                  </div>

                  <div className="flex items-center justify-between text-xs text-ink-3 pt-1">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-ink-4" />
                      {formatSchedule(act.start_time)}
                    </span>
                    <span className="text-xs text-ink-3">
                      Host: <strong className="text-ink-2">{act.host.display_name}</strong>
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-line flex items-center justify-end">
                  <Link
                    to={`/activities/${act.id}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-[#0095F6] transition"
                  >
                    <span>View Outing</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-line/80 bg-surface p-8 sm:p-14 text-center shadow-soft space-y-5">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-3 text-[#0095F6]">
              <Users className="h-8 w-8" />
            </div>
            <div className="max-w-md mx-auto space-y-2">
              <h3 className="text-lg font-bold text-ink">No Upcoming Joined Outings</h3>
              <p className="text-xs text-ink-3 leading-relaxed">
                Browse the discovery board to find football matches, festival pandal hopping, or treks happening around your city.
              </p>
            </div>
            <div className="pt-2">
              <Link
                to="/"
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-slate-800 transition"
              >
                <Compass className="h-4 w-4" />
                Explore Activities
              </Link>
            </div>
          </div>
        )
      ) : (
        /* Requests Tab */
        requestsList.length > 0 ? (
          <div className="space-y-4">
            {requestsList.map((req) => (
              <div
                key={req.id}
                className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-2xl border border-line/90 bg-surface p-5 shadow-soft hover:shadow-md transition"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-ink">
                      {req.activity_title || 'Outing Meetup'}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        req.status === 'PENDING'
                          ? 'bg-amber-100 text-amber-800'
                          : req.status === 'ACCEPTED'
                          ? 'bg-surface-3 text-[#0095F6]'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {req.status === 'PENDING' ? 'Pending Review' : req.status}
                    </span>
                  </div>
                  {req.note && (
                    <p className="text-xs text-ink-3 italic">
                      Your note: "{req.note}"
                    </p>
                  )}
                  <p className="text-[11px] text-ink-4">
                    Submitted on {new Date(req.created_at).toLocaleDateString()}
                  </p>
                </div>

                <Link
                  to={`/activities/${req.activity_id}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-surface-2 px-3.5 py-2 text-xs font-bold text-ink-2 hover:bg-surface-3 transition"
                >
                  <span>View Outing</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-line/80 bg-surface p-8 sm:p-14 text-center shadow-soft space-y-5">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
              <Clock className="h-8 w-8" />
            </div>
            <div className="max-w-md mx-auto space-y-2">
              <h3 className="text-lg font-bold text-ink">No Pending Join Requests</h3>
              <p className="text-xs text-ink-3 leading-relaxed">
                When you apply to join an activity, the host reviews your profile and message before granting entry into the confirmed group.
              </p>
            </div>
            <div className="pt-2">
              <Link
                to="/"
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-slate-800 transition"
              >
                <Compass className="h-4 w-4" />
                Find Activities to Join
              </Link>
            </div>
          </div>
        )
      )}
    </div>
  );
};
