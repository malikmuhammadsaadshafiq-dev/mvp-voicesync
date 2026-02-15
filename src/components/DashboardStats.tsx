'use client';

import { MessageSquare, Clock, CheckCircle, TrendingUp, Users } from 'lucide-react';
import { cn, formatDuration } from '@/lib/utils';

interface StatsProps {
  totalMessages: number;
  totalDuration: number;
  actionItemsCount: number;
  completionRate: number;
}

export function DashboardStats({ totalMessages, totalDuration, actionItemsCount, completionRate }: StatsProps) {
  const stats = [
    {
      label: 'Total Messages',
      value: totalMessages,
      icon: MessageSquare,
      color: 'text-amber-600',
      bg: 'bg-amber-50',
    },
    {
      label: 'Total Duration',
      value: formatDuration(totalDuration),
      icon: Clock,
      color: 'text-rose-600',
      bg: 'bg-rose-50',
    },
    {
      label: 'Action Items',
      value: actionItemsCount,
      icon: CheckCircle,
      color: 'text-green-600',
      bg: 'bg-green-50',
    },
    {
      label: 'Completion Rate',
      value: `${Math.round(completionRate)}%`,
      icon: TrendingUp,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, index) => (
        <div
          key={stat.label}
          className={cn(
            'bg-white/70 backdrop-blur-sm rounded-xl border border-orange-100/50 p-4',
            'hover:bg-white/90 transition-colors',
            'animate-fade-in'
          )}
          style={{ animationDelay: `${index * 50}ms` }}
        >
          <div className="flex items-center gap-3">
            <div className={cn('p-2.5 rounded-lg', stat.bg)}>
              <stat.icon className={cn('w-5 h-5', stat.color)} />
            </div>
            <div>
              <p className="text-sm text-gray-500">{stat.label}</p>
              <p className="text-xl font-semibold text-gray-900 font-variant-numeric">{stat.value}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

interface Activity {
  id: string;
  action: string;
  target: string;
  time: string;
}

export function RecentActivity({ activities }: { activities: Activity[] }) {
  return (
    <div className="bg-white/70 backdrop-blur-sm rounded-xl border border-orange-100/50 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
      {activities.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <Users className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p>No recent activity</p>
        </div>
      ) : (
        <div className="space-y-3">
          {activities.slice(0, 5).map((activity, index) => (
            <div
              key={activity.id}
              className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0 animate-slide-up"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div>
                <p className="text-sm font-medium text-gray-900">{activity.action}</p>
                <p className="text-xs text-gray-500">{activity.target}</p>
              </div>
              <span className="text-xs text-gray-400 font-variant-numeric">{activity.time}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}