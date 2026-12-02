import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/modules/authentication/context/AuthContext';
import { apiClient } from '@/shared/api/client';
import { MeloLogo } from '@/shared/components/MeloLogo';
import {
  Home,
  Compass,
  Users,
  PlusCircle,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  User as UserIcon,
  LogOut,
  Bell,
  CheckCircle2,
  Calendar,
  Clock,
  AlertCircle,
  Check,
  Moon,
  Sun,
} from 'lucide-react';
import { useTheme } from '@/shared/hooks/useTheme';

interface NotificationItem {
  id: string;
  user_id: string;
  title: string;
  content: string;
  notification_type: string;
  link_url?: string | null;
  is_read: boolean;
  created_at: string;
}

interface NotificationListResponse {
  items: NotificationItem[];
  unread_count: number;
}

export const Navbar: React.FC = () => {
  const location = useLocation();
  const queryClient = useQueryClient();
  const { isAuthenticated, user, logout } = useAuth();
  const { theme, toggle: toggleTheme } = useTheme();
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  // Close notifications on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setIsNotifOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Live notifications query (polls every 15s when authenticated)
  const { data: notifData } = useQuery<NotificationListResponse>({
    queryKey: ['user-notifications'],
    queryFn: async () => {
      const res = await apiClient.get<NotificationListResponse>('/notifications?limit=15');
      return res.data;
    },
    enabled: isAuthenticated,
    refetchInterval: 15000,
  });

  // Mark single as read
  const markReadMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiClient.put(`/notifications/${id}/read`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-notifications'] });
    },
  });

  // Mark all as read
  const markAllReadMutation = useMutation({
    mutationFn: async () => {
      await apiClient.put('/notifications/mark-all-read');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-notifications'] });
    },
  });

  const unreadCount = notifData?.unread_count || 0;
  const notifications = notifData?.items || [];

  const navLinks = [
    { label: 'Home', short: 'Home', path: '/', icon: Home },
    { label: 'Explore', short: 'Explore', path: '/explore', icon: Compass },
    { label: 'AI Matches', short: 'Matches', path: '/recommendations', icon: Sparkles, badge: 'Smart' },
    { label: 'My Meetups', short: 'Meetups', path: '/my-activities', icon: Users },
    { label: 'Messages', short: 'Chats', path: '/messages', icon: MessageSquare },
    { label: 'Safety', short: 'Safety', path: '/safety', icon: ShieldCheck },
  ];

  const getNotifIcon = (type: string) => {
    switch (type) {
      case 'REQUEST_ACCEPTED':
        return <CheckCircle2 className="h-4 w-4 text-[#0095F6]" />;
      case 'JOIN_REQUEST':
        return <Clock className="h-4 w-4 text-amber-600" />;
      case 'ACTIVITY_CANCELLED':
        return <AlertCircle className="h-4 w-4 text-rose-600" />;
      default:
        return <Calendar className="h-4 w-4 text-[#0095F6]" />;
    }
  };

  return (
    <>
    <header className="sticky top-0 z-50 w-full border-b border-line bg-surface/90 backdrop-blur-md transition-all">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo with Compass Detail and Gradient Arc */}
        <MeloLogo size="md" showTagline={false} />

        {/* Central Navigation Pills */}
        <nav className="hidden lg:flex items-center gap-1 bg-surface-3 p-1 rounded-2xl border border-line">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                title={link.label}
                className={`relative flex items-center gap-2 whitespace-nowrap px-3 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200 ${
                  isActive
                    ? 'bg-surface text-[#0095F6] shadow-sm font-bold border border-[#0095F6]/20'
                    : 'text-ink-3 hover:text-ink hover:bg-surface/60'
                }`}
              >
                <Icon className={`h-4 w-4 ${isActive ? 'text-[#0095F6]' : 'text-ink-3'}`} />
                <span className="hidden xl:inline">{link.label}</span>
                {link.badge && (
                  <span className="ml-0.5 hidden 2xl:inline rounded-full bg-[linear-gradient(45deg,#FEDA75,#FA7E1E,#D62976,#962FBF,#4F5BD5)] px-1.5 py-0.2 text-[10px] font-black text-white uppercase tracking-wider">
                    {link.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Action Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <Link
            to="/activities/create"
            title="Host Outing"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0095F6] px-2.5 sm:px-4 py-2 text-xs font-bold text-white shadow-md hover:bg-[#1877F2] active:scale-95 transition-all duration-200"
          >
            <PlusCircle className="h-4 w-4" />
            <span className="hidden sm:inline whitespace-nowrap">Host Outing</span>
          </Link>

          <button
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="rounded-xl p-2 text-ink-3 hover:bg-surface-3 hover:text-ink transition"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {isAuthenticated ? (
            <div className="flex items-center gap-1 sm:gap-2 pl-1.5 sm:pl-2 border-l border-line">
              {/* Notification Bell with Badge */}
              <div className="relative" ref={notifRef}>
                <button
                  onClick={() => setIsNotifOpen(!isNotifOpen)}
                  title="Notifications"
                  className="relative rounded-xl p-2 text-ink-3 hover:bg-surface-3 hover:text-ink-2 transition"
                >
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-xs font-black text-white shadow-sm animate-pulse">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>

                {/* Notifications Dropdown Drawer */}
                {isNotifOpen && (
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-3xl bg-surface shadow-2xl border border-line/90 overflow-hidden z-50">
                    <div className="flex items-center justify-between p-4 border-b border-line bg-surface-2/50">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-ink">Notifications</span>
                        {unreadCount > 0 && (
                          <span className="rounded-full bg-rose-100 px-2 py-0.5 text-xs font-bold text-rose-700">
                            {unreadCount} unread
                          </span>
                        )}
                      </div>
                      {unreadCount > 0 && (
                        <button
                          onClick={() => markAllReadMutation.mutate()}
                          disabled={markAllReadMutation.isPending}
                          className="text-xs font-semibold text-[#0095F6] hover:text-ink"
                        >
                          Mark all as read
                        </button>
                      )}
                    </div>

                    <div className="max-h-80 overflow-y-auto divide-y divide-line">
                      {notifications.length === 0 ? (
                        <div className="py-10 text-center text-xs text-ink-4">
                          No notifications yet.
                        </div>
                      ) : (
                        notifications.map((n) => (
                          <div
                            key={n.id}
                            className={`p-3.5 transition flex items-start gap-3 ${
                              n.is_read ? 'bg-surface hover:bg-surface-2' : 'bg-surface-3/40 hover:bg-surface-3/70'
                            }`}
                          >
                            <div className="mt-0.5 shrink-0">{getNotifIcon(n.notification_type)}</div>
                            <div className="flex-1 min-w-0">
                              {n.link_url ? (
                                <Link
                                  to={n.link_url}
                                  onClick={() => {
                                    if (!n.is_read) markReadMutation.mutate(n.id);
                                    setIsNotifOpen(false);
                                  }}
                                  className="text-xs font-bold text-ink hover:text-[#0095F6] block truncate"
                                >
                                  {n.title}
                                </Link>
                              ) : (
                                <p className="text-xs font-bold text-ink truncate">{n.title}</p>
                              )}
                              <p className="text-xs text-ink-3 mt-0.5 line-clamp-2 leading-relaxed">
                                {n.content}
                              </p>
                              <span className="text-xs text-ink-4 mt-1 block">
                                {new Date(n.created_at).toLocaleTimeString(undefined, {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </span>
                            </div>
                            {!n.is_read && (
                              <button
                                onClick={() => markReadMutation.mutate(n.id)}
                                title="Mark read"
                                className="shrink-0 p-1 text-ink-4 hover:text-[#0095F6]"
                              >
                                <Check className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Profile Capsule */}
              <Link
                to="/profile"
                className="flex items-center gap-2.5 rounded-xl border border-line bg-surface p-1.5 2xl:px-3 text-xs font-semibold text-ink-2 hover:border-[#0095F6]/30 hover:shadow-sm transition-all"
              >
                <div className="h-6 w-6 rounded-lg bg-[linear-gradient(45deg,#FEDA75,#FA7E1E,#D62976,#962FBF,#4F5BD5)] text-white flex items-center justify-center font-bold text-xs shadow-sm">
                  {user?.display_name ? user.display_name.charAt(0).toUpperCase() : <UserIcon className="h-3.5 w-3.5" />}
                </div>
                <span className="hidden 2xl:inline max-w-[110px] truncate font-medium text-ink-2">
                  {user?.display_name || 'My Profile'}
                </span>
              </Link>
              <button
                onClick={logout}
                title="Sign Out"
                className="rounded-xl p-2 text-ink-4 hover:bg-red-50 hover:text-red-600 transition"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 pl-1">
              <Link
                to="/login"
                className="rounded-xl px-3.5 py-2 text-xs font-semibold text-ink-3 hover:text-ink hover:bg-surface-3 transition"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="rounded-xl bg-[#0095F6] hover:bg-[#1877F2] px-4 py-2 text-xs font-bold text-white shadow-sm hover:scale-[1.02] active:scale-95 transition"
              >
                Join MELO
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>

    {/* Mobile bottom tabs */}
    <nav className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-6 border-t border-line bg-surface/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)] lg:hidden">
      {navLinks.map((link) => {
        const Icon = link.icon;
        const isActive = location.pathname === link.path;
        return (
          <Link
            key={link.path}
            to={link.path}
            className={`flex flex-col items-center gap-0.5 py-2 text-xs font-semibold ${
              isActive ? 'text-[#0095F6]' : 'text-ink-3'
            }`}
          >
            <Icon className="h-5 w-5" />
            {link.short}
          </Link>
        );
      })}
    </nav>
    </>
  );
};
