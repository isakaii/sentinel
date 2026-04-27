"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/lib/contexts/AuthContext";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Course, Event, EventType } from "@/lib/types";
import { isUpcoming } from "@/lib/utils/date";
import { User, BookOpen, Calendar, CheckCircle2, Clock, FileText, GraduationCap, Pencil, Star } from "lucide-react";
import { cn } from "@/lib/utils/cn";

const EVENT_TYPE_CONFIG: Record<EventType, { label: string; color: string; icon: React.ElementType }> = {
  assignment: { label: "Assignments", color: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400", icon: FileText },
  exam: { label: "Exams", color: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400", icon: GraduationCap },
  quiz: { label: "Quizzes", color: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400", icon: Pencil },
  reading: { label: "Readings", color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400", icon: BookOpen },
  important_date: { label: "Important Dates", color: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400", icon: Star },
};

function StatCard({ label, value, icon: Icon, color }: { label: string; value: number; icon: React.ElementType; color: string }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-800">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{label}</p>
        <div className={cn("rounded-lg p-2", color)}>
          <Icon className="h-4 w-4" />
        </div>
      </div>
      <p className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">{value}</p>
    </div>
  );
}

export default function ProfilePage() {
  const { user } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [coursesRes, eventsRes] = await Promise.all([
        fetch("/api/courses"),
        fetch("/api/events"),
      ]);

      if (coursesRes.ok) {
        const { courses: fetched } = await coursesRes.json();
        setCourses(fetched || []);
      }
      if (eventsRes.ok) {
        const { events: fetched } = await eventsRes.json();
        setEvents(fetched || []);
      }
    } catch (error) {
      console.error("Error fetching profile data:", error);
    } finally {
      setLoading(false);
    }
  };

  const displayName = user?.user_metadata?.name || user?.email?.split("@")[0] || "Student";
  const email = user?.email || "";
  const memberSince = user?.created_at ? new Date(user.created_at).toLocaleDateString("en-US", { month: "long", year: "numeric" }) : "";
  const initials = displayName.slice(0, 2).toUpperCase();

  const completedEvents = events.filter((e) => e.completed);
  const upcomingEvents = events.filter((e) => !e.completed && isUpcoming(e.date));

  const eventTypeCounts = (Object.keys(EVENT_TYPE_CONFIG) as EventType[]).map((type) => ({
    type,
    count: events.filter((e) => e.type === type).length,
  }));

  const completionRate = events.length > 0 ? Math.round((completedEvents.length / events.length) * 100) : 0;

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-b-2 border-red-700"></div>
            <p className="text-gray-600 dark:text-gray-400">Loading profile...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Profile Header */}
        <div className="flex items-center gap-6 rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
          <div className="flex h-20 w-20 flex-shrink-0 items-center justify-center rounded-full bg-red-700 text-2xl font-bold text-white">
            {initials}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{displayName}</h1>
            <p className="mt-0.5 text-gray-500 dark:text-gray-400">{email}</p>
            {memberSince && (
              <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-400 dark:text-gray-500">
                <Calendar className="h-3.5 w-3.5" />
                Member since {memberSince}
              </p>
            )}
          </div>
        </div>

        {/* Stats Overview */}
        <div>
          <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">Overview</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <StatCard
              label="Courses"
              value={courses.length}
              icon={BookOpen}
              color="bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400"
            />
            <StatCard
              label="Total Events"
              value={events.length}
              icon={Calendar}
              color="bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400"
            />
            <StatCard
              label="Completed"
              value={completedEvents.length}
              icon={CheckCircle2}
              color="bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400"
            />
            <StatCard
              label="Upcoming"
              value={upcomingEvents.length}
              icon={Clock}
              color="bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400"
            />
          </div>
        </div>

        {/* Completion Progress */}
        {events.length > 0 && (
          <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Completion Rate</h2>
              <span className="text-2xl font-bold text-gray-900 dark:text-white">{completionRate}%</span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-700">
              <div
                className="h-3 rounded-full bg-red-700 transition-all duration-500"
                style={{ width: `${completionRate}%` }}
              />
            </div>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              {completedEvents.length} of {events.length} events completed
            </p>
          </div>
        )}

        {/* Event Breakdown */}
        {events.length > 0 && (
          <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
            <h2 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">Event Breakdown</h2>
            <div className="space-y-3">
              {eventTypeCounts
                .filter((e) => e.count > 0)
                .sort((a, b) => b.count - a.count)
                .map(({ type, count }) => {
                  const config = EVENT_TYPE_CONFIG[type];
                  const Icon = config.icon;
                  const pct = Math.round((count / events.length) * 100);
                  return (
                    <div key={type} className="flex items-center gap-3">
                      <div className={cn("flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg", config.color)}>
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="flex-1">
                        <div className="mb-1 flex items-center justify-between text-sm">
                          <span className="font-medium text-gray-700 dark:text-gray-300">{config.label}</span>
                          <span className="text-gray-500 dark:text-gray-400">{count}</span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-700">
                          <div
                            className="h-1.5 rounded-full bg-red-700/70 transition-all duration-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {/* Empty state */}
        {events.length === 0 && courses.length === 0 && (
          <div className="rounded-xl border border-gray-200 bg-white p-12 text-center dark:border-gray-700 dark:bg-gray-800">
            <User className="mx-auto mb-4 h-12 w-12 text-gray-300 dark:text-gray-600" />
            <p className="text-gray-500 dark:text-gray-400">Upload a syllabus to get started and see your stats here.</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
