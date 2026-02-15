'use client';

import { useState, useEffect } from 'react';
import { 
  Mic, 
  Search, 
  Settings, 
  LayoutDashboard, 
  Home, 
  Moon, 
  Sun, 
  Download,
  MessageSquare,
  SlidersHorizontal,
  CheckCircle,
  Loader2,
  X
} from 'lucide-react';
import { VoiceCard } from '@/components/VoiceCard';
import { RecordingModal } from '@/components/RecordingModal';
import { DashboardStats, RecentActivity } from '@/components/DashboardStats';
import { cn, formatDate, generateId } from '@/lib/utils';

interface VoiceMessage {
  id: string;
  title: string;
  sender: string;
  duration: number;
  transcript: string;
  actionItems: string[];
  timestamp: string;
  status: 'completed' | 'processing';
  participants: string[];
}

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error';
}

export default function HomePage() {
  const [activeTab, setActiveTab] = useState('home');
  const [messages, setMessages] = useState<VoiceMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('date');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [showRecordingModal, setShowRecordingModal] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [darkMode, setDarkMode] = useState(false);
  const [userName, setUserName] = useState('');
  const [activities, setActivities] = useState<{id: string; action: string; target: string; time: string}[]>([]);

  const initialMessages: VoiceMessage[] = [
    {
      id: '1',
      title: 'Q3 Engineering Roadmap Discussion',
      sender: 'Sarah Chen',
      duration: 245,
      transcript: 'Hey team, I wanted to walk through our priorities for Q3. We are focusing on performance improvements and the new real-time collaboration features. The database migration should be completed by mid-July.',
      actionItems: ['Complete database migration by July 15', 'Schedule architecture review for real-time features', 'Update performance benchmarks'],
      timestamp: '2024-03-15T10:30:00Z',
      status: 'completed',
      participants: ['Sarah Chen', 'Marcus Rodriguez', 'Emily Watson']
    },
    {
      id: '2',
      title: 'Bug Triage: Critical Production Issues',
      sender: 'Marcus Rodriguez',
      duration: 189,
      transcript: 'We have three critical bugs that need immediate attention. The authentication service is experiencing intermittent failures, and the payment webhook is not processing retries correctly.',
      actionItems: ['Fix authentication service failures', 'Investigate payment webhook retry logic', 'Deploy hotfix to production'],
      timestamp: '2024-03-14T14:20:00Z',
      status: 'completed',
      participants: ['Marcus Rodriguez', 'James Liu']
    },
    {
      id: '3',
      title: 'Design System Component Updates',
      sender: 'Emily Watson',
      duration: 156,
      transcript: 'I have updated the button components with new hover states and added the missing icon variants. The documentation is now live in Storybook. Please review the changes before we merge to main.',
      actionItems: ['Review Storybook documentation', 'Update Figma library with new variants', 'Schedule design handoff meeting'],
      timestamp: '2024-03-13T09:15:00Z',
      status: 'completed',
      participants: ['Emily Watson', 'Jessica Lee', 'David Kim']
    },
    {
      id: '4',
      title: 'Sprint 24 Retrospective',
      sender: 'James Liu',
      duration: 312,
      transcript: 'Great work this sprint everyone. We shipped the analytics dashboard ahead of schedule. However, we underestimated the complexity of the export feature. Let us discuss how to improve our estimation process.',
      actionItems: ['Refine estimation guidelines for export features', 'Document analytics dashboard implementation', 'Plan celebration for early delivery'],
      timestamp: '2024-03-12T16:45:00Z',
      status: 'completed',
      participants: ['James Liu', 'Sarah Chen', 'Marcus Rodriguez', 'Emily Watson']
    },
    {
      id: '5',
      title: 'Client Feedback: Enterprise Features',
      sender: 'Olivia Park',
      duration: 278,
      transcript: 'The enterprise team has requested additional SSO options and audit logging capabilities. They need SAML support by end of quarter and detailed activity logs for compliance purposes.',
      actionItems: ['Research SAML implementation options', 'Design audit logging architecture', 'Schedule client feedback session'],
      timestamp: '2024-03-11T11:00:00Z',
      status: 'completed',
      participants: ['Olivia Park', 'Michael Chen', 'Robert Taylor']
    },
    {
      id: '6',
      title: 'Database Architecture Decision',
      sender: 'David Kim',
      duration: 198,
      transcript: 'After evaluating PostgreSQL versus CockroachDB, I recommend we stick with PostgreSQL for now. The migration complexity outweighs the benefits for our current scale. We can revisit this decision next year.',
      actionItems: ['Document architecture decision record', 'Optimize current PostgreSQL configuration', 'Set reminder to revisit Q1 2025'],
      timestamp: '2024-03-10T13:30:00Z',
      status: 'completed',
      participants: ['David Kim', 'Marcus Rodriguez']
    },
    {
      id: '7',
      title: 'Async Standup: Engineering Team',
      sender: 'Anna Schmidt',
      duration: 124,
      transcript: 'Yesterday I completed the API rate limiting implementation. Today I am working on the caching layer optimization. Blocked on the AWS credentials for the new environment.',
      actionItems: ['Provide AWS credentials to Anna', 'Review rate limiting PR', 'Test caching layer changes'],
      timestamp: '2024-03-09T08:00:00Z',
      status: 'completed',
      participants: ['Anna Schmidt', 'James Liu']
    },
    {
      id: '8',
      title: 'Product Strategy: Q2 Planning',
      sender: 'Michael Chen',
      duration: 356,
      transcript: 'Looking at our competitive landscape, we need to prioritize mobile experience improvements. User retention drops significantly on mobile devices compared to desktop. I propose we allocate 40% of Q2 resources to mobile enhancements.',
      actionItems: ['Analyze mobile retention data', 'Draft mobile roadmap proposal', 'Schedule stakeholder review meeting'],
      timestamp: '2024-03-08T15:00:00Z',
      status: 'completed',
      participants: ['Michael Chen', 'Olivia Park', 'Sarah Chen']
    },
    {
      id: '9',
      title: 'Code Review Discussion: Auth Module',
      sender: 'Jessica Lee',
      duration: 167,
      transcript: 'I have reviewed the authentication module PR. Overall great work, but we need to add more test coverage for the edge cases around token expiration. Also, please update the error handling to use our standard format.',
      actionItems: ['Add tests for token expiration edge cases', 'Standardize error handling format', 'Re-request review when updated'],
      timestamp: '2024-03-07T10:45:00Z',
      status: 'completed',
      participants: ['Jessica Lee', 'Marcus Rodriguez']
    },
    {
      id: '10',
      title: 'Infrastructure Cost Optimization',
      sender: 'Robert Taylor',
      duration: 234,
      transcript: 'Our AWS bill increased 30% last month. I identified several unused RDS instances and oversized EC2 instances. We can save approximately $5000 monthly by rightsizing these resources and implementing auto-shutdown for dev environments.',
      actionItems: ['Terminate unused RDS instances', 'Rightsize EC2 instances', 'Implement dev environment auto-shutdown'],
      timestamp: '2024-03-06T14:00:00Z',
      status: 'completed',
      participants: ['Robert Taylor', 'David Kim']
    },
    {
      id: '11',
      title: 'User Research: Onboarding Flow',
      sender: 'Lisa Wang',
      duration: 201,
      transcript: 'We conducted usability tests with 12 new users. The main friction point is the team invitation step. Users are confused about whether to invite colleagues immediately or skip and do it later.',
      actionItems: ['Redesign team invitation step', 'Add skip option with clear consequences', 'A/B test new onboarding flow'],
      timestamp: '2024-03-05T11:30:00Z',
      status: 'completed',
      participants: ['Lisa Wang', 'Emily Watson', 'Michael Chen']
    },
    {
      id: '12',
      title: 'Security Audit Results',
      sender: 'Chris Martin',
      duration: 289,
      transcript: 'The external security audit revealed two medium-risk vulnerabilities in our file upload handling and one low-risk issue with session management. I have prepared a remediation plan with timelines for each item.',
      actionItems: ['Fix file upload validation vulnerability', 'Implement stricter session timeout controls', 'Schedule follow-up audit'],
      timestamp: '2024-03-04T09:00:00Z',
      status: 'completed',
      participants: ['Chris Martin', 'David Kim', 'James Liu']
    }
  ];

  useEffect(() => {
    const timer = setTimeout(() => {
      const saved = localStorage.getItem('voicesync_messages');
      const savedName = localStorage.getItem('voicesync_username');
      const savedDark = localStorage.getItem('voicesync_darkmode');
      const savedActivities = localStorage.getItem('voicesync_activities');
      
      if (saved) {
        setMessages(JSON.parse(saved));
      } else {
        setMessages(initialMessages);
      }
      
      if (savedName) setUserName(savedName);
      if (savedDark) setDarkMode(JSON.parse(savedDark));
      if (savedActivities) setActivities(JSON.parse(savedActivities));
      
      setLoading(false);
    }, 800);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!loading) {
      localStorage.setItem('voicesync_messages', JSON.stringify(messages));
    }
  }, [messages, loading]);

  useEffect(() => {
    localStorage.setItem('voicesync_darkmode', JSON.stringify(darkMode));
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem('voicesync_activities', JSON.stringify(activities));
  }, [activities]);

  const addToast = (message: string, type: 'success' | 'error' = 'success') => {
    const id = generateId();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  };

  const handleDelete = (id: string) => {
    setDeletingId(id);
    setTimeout(() => {
      const message = messages.find(m => m.id === id);
      setMessages(prev => prev.filter(m => m.id !== id));
      setDeletingId(null);
      addToast('Message deleted successfully');
      
      if (message) {
        setActivities(prev => [{
          id: generateId(),
          action: 'Deleted voice message',
          target: message.title,
          time: 'Just now'
        }, ...prev]);
      }
    }, 200);
  };

  const handleSaveRecording = (message: VoiceMessage) => {
    setMessages(prev => [message, ...prev]);
    addToast('Voice message recorded and transcribed');
    setActivities(prev => [{
      id: generateId(),
      action: 'Recorded new voice message',
      target: message.title,
      time: 'Just now'
    }, ...prev]);
  };

  const handleExport = () => {
    const data = JSON.stringify(messages, null, 2);
    navigator.clipboard.writeText(data);
    addToast('Data copied to clipboard');
  };

  const filteredMessages = messages
    .filter(m => 
      m.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.sender.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.transcript.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === 'date') return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
      if (sortBy === 'duration') return b.duration - a.duration;
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      return 0;
    });

  const totalDuration = messages.reduce((acc, m) => acc + m.duration, 0);
  const actionItemsCount = messages.reduce((acc, m) => acc + m.actionItems.length, 0);
  const completionRate = messages.length > 0 ? 100 : 0;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-gray-500">Loading VoiceSync...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <nav className="sticky top-0 z-40 w-full h-14 bg-white/80 backdrop-blur-md border-b border-orange-100/50">
        <div className="max-w-[1080px] mx-auto px-4 h-full flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-amber-500 to-rose-500 flex items-center justify-center">
              <Mic className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold text-lg text-gray-900">VoiceSync</span>
          </div>

          <div className="flex items-center gap-1 bg-gray-100/50 rounded-lg p-1">
            {[
              { id: 'home', label: 'Home', icon: Home },
              { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
              { id: 'settings', label: 'Settings', icon: Settings },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all cursor-pointer',
                  activeTab === tab.id 
                    ? 'bg-white text-amber-600 shadow-sm' 
                    : 'text-gray-600 hover:text-gray-900'
                )}
              >
                <tab.icon className="w-4 h-4" />
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </nav>

      <main className="max-w-[1080px] mx-auto px-4 py-6">
        {activeTab === 'home' && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-semibold text-gray-900">Voice Messages</h1>
                <p className="text-sm text-gray-500 mt-1">Async discussions with AI-powered insights</p>
              </div>
              <button
                onClick={() => setShowRecordingModal(true)}
                className={cn(
                  'flex items-center gap-2 px-4 py-2 rounded-lg',
                  'bg-gradient-to-r from-amber-500 to-rose-500 text-white',
                  'shadow-lg shadow-amber-500/25',
                  'hover:from-amber-600 hover:to-rose-600',
                  'active:scale-95 transition-all cursor-pointer'
                )}
              >
                <Mic className="w-4 h-4" />
                <span className="text-sm font-medium">Record Message</span>
              </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search messages, transcripts, or speakers..."
                  className={cn(
                    'w-full h-9 pl-9 pr-4 rounded-lg border border-gray-200',
                    'bg-white/50 text-sm placeholder:text-gray-400',
                    'focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20',
                    'transition-all outline-none'
                  )}
                />
              </div>
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-gray-400" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className={cn(
                    'h-9 px-3 rounded-lg border border-gray-200 bg-white/50',
                    'text-sm focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20',
                    'outline-none cursor-pointer'
                  )}
                >
                  <option value="date">Sort by Date</option>
                  <option value="duration">Sort by Duration</option>
                  <option value="title">Sort by Title</option>
                </select>
              </div>
            </div>

            {filteredMessages.length === 0 ? (
              <div className="text-center py-16 bg-white/50 rounded-2xl border border-orange-100/50">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-amber-50 flex items-center justify-center">
                  <MessageSquare className="w-8 h-8 text-amber-500" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No messages found</h3>
                <p className="text-sm text-gray-500 mb-4">Record your first voice message to get started</p>
                <button
                  onClick={() => setShowRecordingModal(true)}
                  className={cn(
                    'px-4 py-2 rounded-lg text-sm font-medium',
                    'bg-gradient-to-r from-amber-500 to-rose-500 text-white',
                    'hover:from-amber-600 hover:to-rose-600',
                    'active:scale-95 transition-all cursor-pointer'
                  )}
                >
                  Record Message
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {filteredMessages.map((message, index) => (
                  <div
                    key={message.id}
                    style={{ animationDelay: `${Math.min(index * 50, 200)}ms` }}
                    className="animate-slide-up"
                  >
                    <VoiceCard
                      message={message}
                      onDelete={handleDelete}
                      isDeleting={deletingId === message.id}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'dashboard' && (
          <div className="space-y-6 animate-fade-in">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">Dashboard</h1>
              <p className="text-sm text-gray-500 mt-1">Team productivity insights</p>
            </div>

            <DashboardStats
              totalMessages={messages.length}
              totalDuration={totalDuration}
              actionItemsCount={actionItemsCount}
              completionRate={completionRate}
            />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <RecentActivity activities={activities} />
              
              <div className="bg-white/70 backdrop-blur-sm rounded-xl border border-orange-100/50 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Stats</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between py-2 border-b border-gray-100">
                    <span className="text-sm text-gray-600">Avg. Message Length</span>
                    <span className="text-sm font-medium text-gray-900 font-variant-numeric">
                      {messages.length > 0 ? formatDuration(Math.round(totalDuration / messages.length)) : '0:00'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-gray-100">
                    <span className="text-sm text-gray-600">Action Items / Message</span>
                    <span className="text-sm font-medium text-gray-900 font-variant-numeric">
                      {messages.length > 0 ? (actionItemsCount / messages.length).toFixed(1) : '0'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-gray-100">
                    <span className="text-sm text-gray-600">This Week</span>
                    <span className="text-sm font-medium text-gray-900 font-variant-numeric">
                      {messages.filter(m => new Date(m.timestamp) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)).length} messages
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="max-w-2xl space-y-6 animate-fade-in">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900">Settings</h1>
              <p className="text-sm text-gray-500 mt-1">Manage your preferences</p>
            </div>

            <div className="bg-white/70 backdrop-blur-sm rounded-xl border border-orange-100/50 p-6 space-y-6">
              <div className="flex items-center justify-between py-2">
                <div>
                  <h3 className="text-sm font-medium text-gray-900">Dark Mode</h3>
                  <p className="text-xs text-gray-500">Toggle between light and dark themes</p>
                </div>
                <button
                  onClick={() => setDarkMode(!darkMode)}
                  className={cn(
                    'relative w-11 h-6 rounded-full transition-colors cursor-pointer',
                    darkMode ? 'bg-amber-500' : 'bg-gray-200'
                  )}
                >
                  <span
                    className={cn(
                      'absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform',
                      darkMode ? 'translate-x-5' : 'translate-x-0'
                    )}
                  >
                    {darkMode ? <Moon className="w-3 h-3 text-amber-500" /> : <Sun className="w-3 h-3 text-gray-400" />}
                  </span>
                </button>
              </div>

              <div className="border-t border-gray-100 pt-6">
                <label className="block text-sm font-medium text-gray-900 mb-1.5">
                  Display Name
                </label>
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => {
                    setUserName(e.target.value);
                    localStorage.setItem('voicesync_username', e.target.value);
                  }}
                  placeholder="e.g., Alex Johnson"
                  className={cn(
                    'w-full h-9 px-3 rounded-lg border border-gray-200',
                    'bg-white/50 text-sm placeholder:text-gray-400',
                    'focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20',
                    'transition-all outline-none'
                  )}
                />
              </div>

              <div className="border-t border-gray-100 pt-6">
                <h3 className="text-sm font-medium text-gray-900 mb-3">Data Management</h3>
                <button
                  onClick={handleExport}
                  className={cn(
                    'flex items-center gap-2 px-4 py-2 rounded-lg',
                    'border border-gray-200 text-gray-700',
                    'hover:bg-gray-50 active:scale-95',
                    'transition-all cursor-pointer text-sm font-medium'
                  )}
                >
                  <Download className="w-4 h-4" />
                  Export Data
                </button>
              </div>

              <div className="border-t border-gray-100 pt-6">
                <h3 className="text-sm font-medium text-gray-900 mb-3">Integrations</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between py-2">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center">
                        <span className="text-xs font-bold text-purple-600">Sl</span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">Slack</p>
                        <p className="text-xs text-gray-500">Share messages to channels</p>
                      </div>
                    </div>
                    <button className="text-sm text-amber-600 font-medium hover:text-amber-700 cursor-pointer">
                      Connect
                    </button>
                  </div>
                  <div className="flex items-center justify-between py-2">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center">
                        <span className="text-xs font-bold text-indigo-600">Di</span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">Discord</p>
                        <p className="text-xs text-gray-500">Sync with your servers</p>
                      </div>
                    </div>
                    <button className="text-sm text-amber-600 font-medium hover:text-amber-700 cursor-pointer">
                      Connect
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <RecordingModal
        isOpen={showRecordingModal}
        onClose={() => setShowRecordingModal(false)}
        onSave={handleSaveRecording}
      />

      <div className="fixed bottom-4 right-4 z-50 space-y-2">
        {toasts.map((toast, index) => (
          <div
            key={toast.id}
            className={cn(
              'flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg',
              'animate-slide-in-right',
              toast.type === 'success' ? 'bg-gray-900 text-white' : 'bg-red-600 text-white'
            )}
            style={{ animationDelay: `${index * 50}ms` }}
          >
            {toast.type === 'success' ? (
              <CheckCircle className="w-4 h-4" />
            ) : (
              <X className="w-4 h-4" />
            )}
            <span className="text-sm font-medium">{toast.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}