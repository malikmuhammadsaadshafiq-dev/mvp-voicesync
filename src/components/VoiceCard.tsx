'use client';

import { useState } from 'react';
import { Play, Pause, Trash2, CheckCircle, Clock, Users, Sparkles } from 'lucide-react';
import { cn, formatDuration, formatDate } from '@/lib/utils';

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

interface VoiceCardProps {
  message: VoiceMessage;
  onDelete: (id: string) => void;
  isDeleting: boolean;
}

export function VoiceCard({ message, onDelete, isDeleting }: VoiceCardProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const togglePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsPlaying(!isPlaying);
    setTimeout(() => setIsPlaying(false), 2000);
  };

  return (
    <article
      className={cn(
        'group relative bg-white/70 backdrop-blur-sm rounded-xl border border-orange-100/50 p-4',
        'transition-all duration-200 ease-out',
        'hover:bg-white/90 hover:border-amber-300/50',
        isDeleting && 'opacity-0 scale-95',
        'cursor-pointer'
      )}
      style={{ transitionProperty: 'opacity, transform' }}
      onClick={() => setIsExpanded(!isExpanded)}
    >
      <div className="flex items-start gap-4">
        <button
          onClick={togglePlay}
          className={cn(
            'flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center',
            'bg-gradient-to-r from-amber-500 to-rose-500 text-white',
            'shadow-lg shadow-amber-500/25',
            'active:scale-95 transition-transform',
            'cursor-pointer'
          )}
          aria-label={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-medium text-gray-900 truncate text-base leading-tight">
              {message.title}
            </h3>
            {message.actionItems.length > 0 && (
              <span className="flex-shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 text-xs font-medium">
                <Sparkles className="w-3 h-3" />
                {message.actionItems.length}
              </span>
            )}
          </div>

          <div className="flex items-center gap-3 text-sm text-gray-500 mb-2">
            <span className="font-medium text-gray-700">{message.sender}</span>
            <span className="text-gray-300">•</span>
            <span className="font-variant-numeric">{formatDuration(message.duration)}</span>
            <span className="text-gray-300">•</span>
            <span>{formatDate(message.timestamp)}</span>
          </div>

          <p className="text-sm text-gray-600 line-clamp-2 leading-relaxed">
            {message.transcript}
          </p>

          {isExpanded && (
            <div className="mt-4 pt-4 border-t border-gray-100 animate-fade-in">
              {message.actionItems.length > 0 && (
                <div className="mb-4">
                  <h4 className="text-sm font-medium text-gray-900 mb-2 flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    Action Items
                  </h4>
                  <ul className="space-y-2">
                    {message.actionItems.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm text-gray-700">
                        <span className="flex-shrink-0 w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex items-center gap-4 text-xs text-gray-500">
                <div className="flex items-center gap-1">
                  <Users className="w-3.5 h-3.5" />
                  <span>{message.participants.length} participants</span>
                </div>
                <div className="flex items-center gap-1">
                  {message.status === 'completed' ? (
                    <>
                      <CheckCircle className="w-3.5 h-3.5 text-green-600" />
                      <span>Transcribed</span>
                    </>
                  ) : (
                    <>
                      <Clock className="w-3.5 h-3.5 text-amber-600" />
                      <span>Processing</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete(message.id);
          }}
          className={cn(
            'flex-shrink-0 p-2 rounded-lg text-gray-400',
            'hover:bg-red-50 hover:text-red-600',
            'active:scale-95 transition-all',
            'cursor-pointer'
          )}
          aria-label="Delete message"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </article>
  );
}