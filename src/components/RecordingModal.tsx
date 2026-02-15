'use client';

import { useState, useRef } from 'react';
import { X, Mic, Square, Loader2, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { transcribeAudio } from '@/lib/ai';

interface RecordingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (message: any) => void;
}

export function RecordingModal({ isOpen, onClose, onSave }: RecordingModalProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [title, setTitle] = useState('');
  const [titleError, setTitleError] = useState('');
  const [recordingTime, setRecordingTime] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  if (!isOpen) return null;

  const startRecording = () => {
    if (!title.trim()) {
      setTitleError('Please enter a title before recording');
      return;
    }
    setTitleError('');
    setIsRecording(true);
    setRecordingTime(0);
    intervalRef.current = setInterval(() => {
      setRecordingTime(prev => prev + 1);
    }, 1000);
  };

  const stopRecording = async () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setIsRecording(false);
    setIsProcessing(true);

    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const mockTranscript = `Hey team, just wanted to share some updates on the project. I've reviewed the latest designs and they look great. We need to schedule a follow-up meeting to discuss the implementation details. Also, please make sure to update the documentation before Friday.`;
      
      const result = await transcribeAudio(mockTranscript);
      
      onSave({
        id: Math.random().toString(36).substring(2, 9),
        title: title.trim(),
        sender: 'You',
        duration: recordingTime,
        transcript: result.transcript || mockTranscript,
        actionItems: result.actionItems.length > 0 ? result.actionItems : [
          'Schedule follow-up meeting to discuss implementation',
          'Update documentation before Friday'
        ],
        timestamp: new Date().toISOString(),
        status: 'completed',
        participants: ['You']
      });
      
      setTitle('');
      setRecordingTime(0);
      onClose();
    } catch (error) {
      console.error('Transcription failed:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-lg bg-white/90 backdrop-blur-xl rounded-2xl shadow-2xl border border-orange-100 p-6 animate-slide-up">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 active:scale-95 transition-all cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-1">Record Voice Message</h2>
          <p className="text-sm text-gray-500">AI will transcribe and extract action items automatically</p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Message Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (e.target.value.trim()) setTitleError('');
              }}
              placeholder="e.g., Q3 Planning Discussion"
              className={cn(
                'w-full h-9 px-3 rounded-md border text-sm',
                'bg-transparent placeholder:text-gray-400',
                'focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20',
                'transition-all outline-none',
                titleError ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : 'border-gray-200'
              )}
              disabled={isRecording || isProcessing}
            />
            {titleError && (
              <p className="mt-1.5 text-xs text-red-600">{titleError}</p>
            )}
          </div>

          <div className="flex items-center justify-center py-8">
            {isProcessing ? (
              <div className="flex flex-col items-center gap-3">
                <div className="relative">
                  <div className="w-16 h-16 rounded-full bg-amber-100 flex items-center justify-center">
                    <Sparkles className="w-8 h-8 text-amber-600" />
                  </div>
                  <div className="absolute inset-0 rounded-full border-2 border-amber-500 border-t-transparent animate-spin" />
                </div>
                <p className="text-sm font-medium text-gray-700">AI is transcribing...</p>
              </div>
            ) : isRecording ? (
              <div className="flex flex-col items-center gap-4">
                <div className="relative">
                  <div className="absolute inset-0 rounded-full bg-red-500/30 animate-pulse" />
                  <div className="relative w-20 h-20 rounded-full bg-red-500 flex items-center justify-center shadow-lg shadow-red-500/30">
                    <Square className="w-8 h-8 text-white" />
                  </div>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-variant-numeric font-semibold text-gray-900">
                    {formatTime(recordingTime)}
                  </p>
                  <p className="text-sm text-gray-500 mt-1">Recording...</p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-4">
                <button
                  onClick={startRecording}
                  className={cn(
                    'w-20 h-20 rounded-full bg-gradient-to-r from-amber-500 to-rose-500',
                    'flex items-center justify-center shadow-xl shadow-amber-500/25',
                    'hover:from-amber-600 hover:to-rose-600 active:scale-95',
                    'transition-all cursor-pointer'
                  )}
                >
                  <Mic className="w-8 h-8 text-white" />
                </button>
                <p className="text-sm text-gray-500">Tap to start recording</p>
              </div>
            )}
          </div>

          {isRecording && (
            <button
              onClick={stopRecording}
              className={cn(
                'w-full py-2.5 px-4 rounded-lg font-medium text-sm',
                'bg-gray-900 text-white hover:bg-gray-800',
                'active:scale-[0.98] transition-all cursor-pointer'
              )}
            >
              Stop Recording
            </button>
          )}
        </div>
      </div>
    </div>
  );
}