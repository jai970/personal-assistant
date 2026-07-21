import React, { useState, useEffect, useRef } from 'react';
import { Send, Mic, MicOff, RefreshCw, Sparkles, CornerDownLeft } from 'lucide-react';

interface ChatInputProps {
  onSendMessage: (text: string) => void;
  isDisabled: boolean;
  activeScenarioName?: string;
}

type MicState = 'idle' | 'listening' | 'processing';

const MOCK_TRANSCRIPTS = [
  'Schedule a project review for tomorrow at 2 PM',
  'What are my tasks for this week?',
  'Schedule team lunch this Friday',
  'Delete the standup meeting on Friday',
  'Sync calendar updates immediately'
];

export default function ChatInput({ onSendMessage, isDisabled, activeScenarioName }: ChatInputProps) {
  const [text, setText] = useState('');
  const [micState, setMicState] = useState<MicState>('idle');
  const [transcript, setTranscript] = useState('');
  const transcriptTimerRef = useRef<NodeJS.Timeout | null>(null);
  const letterTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Stop transcription simulation when unmounting or changing state
  useEffect(() => {
    return () => {
      if (transcriptTimerRef.current) clearTimeout(transcriptTimerRef.current);
      if (letterTimerRef.current) clearInterval(letterTimerRef.current);
    };
  }, []);

  const handleSend = () => {
    if (text.trim() && !isDisabled) {
      onSendMessage(text.trim());
      setText('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Simulates real-time voice transcription
  const startMockListening = () => {
    setMicState('listening');
    setTranscript('');
    
    // Choose a transcript based on the active scenario, or select a random one
    let targetPhrase = MOCK_TRANSCRIPTS[0];
    if (activeScenarioName) {
      if (activeScenarioName.includes('Tasks')) targetPhrase = MOCK_TRANSCRIPTS[1];
      else if (activeScenarioName.includes('Lunch') || activeScenarioName.includes('Clarifying')) targetPhrase = MOCK_TRANSCRIPTS[2];
      else if (activeScenarioName.includes('Delete') || activeScenarioName.includes('Confirmation')) targetPhrase = MOCK_TRANSCRIPTS[3];
      else if (activeScenarioName.includes('Error') || activeScenarioName.includes('Integration')) targetPhrase = MOCK_TRANSCRIPTS[4];
    } else {
      targetPhrase = MOCK_TRANSCRIPTS[Math.floor(Math.random() * MOCK_TRANSCRIPTS.length)];
    }

    let currentLetterIdx = 0;
    
    letterTimerRef.current = setInterval(() => {
      if (currentLetterIdx < targetPhrase.length) {
        setTranscript((prev) => prev + targetPhrase.charAt(currentLetterIdx));
        currentLetterIdx++;
      } else {
        if (letterTimerRef.current) clearInterval(letterTimerRef.current);
        
        // Auto-process once transcription completes
        transcriptTimerRef.current = setTimeout(() => {
          stopMockListeningAndCommit(targetPhrase);
        }, 1200);
      }
    }, 55);
  };

  const stopMockListeningAndCommit = (finalText: string) => {
    if (letterTimerRef.current) clearInterval(letterTimerRef.current);
    if (transcriptTimerRef.current) clearTimeout(transcriptTimerRef.current);

    setMicState('processing');
    
    // Simulate natural processing delay (e.g. noise cancellation / token analysis)
    setTimeout(() => {
      setText(finalText);
      setMicState('idle');
      setTranscript('');
    }, 600);
  };

  const handleMicClick = () => {
    if (isDisabled) return;

    if (micState === 'idle') {
      startMockListening();
    } else if (micState === 'listening') {
      stopMockListeningAndCommit(transcript || 'Schedule a project review for tomorrow at 2 PM');
    }
  };

  return (
    <div className="border-t border-gray-100 bg-white p-5 space-y-3.5 relative">
      {/* Transcript Preview Overlay */}
      {micState !== 'idle' && (
        <div className="absolute left-6 right-6 bottom-full mb-3 bg-indigo-900/95 backdrop-blur-md rounded-2xl p-4 shadow-xl border border-indigo-700/50 flex flex-col space-y-2 animate-slide-up">
          <div className="flex items-center justify-between text-indigo-200 text-xs font-semibold">
            <span className="flex items-center space-x-1.5">
              {micState === 'listening' ? (
                <>
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                  </span>
                  <span className="text-rose-300 font-mono tracking-wider animate-pulse uppercase">LIVE TRANSCRIBING...</span>
                </>
              ) : (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-400" />
                  <span>DECODING VOICE WAVESTREAM...</span>
                </>
              )}
            </span>
            <button
              onClick={() => {
                if (letterTimerRef.current) clearInterval(letterTimerRef.current);
                if (transcriptTimerRef.current) clearTimeout(transcriptTimerRef.current);
                setMicState('idle');
                setTranscript('');
              }}
              className="text-indigo-300 hover:text-white hover:bg-white/10 px-2 py-0.5 rounded text-[10px]"
            >
              Cancel
            </button>
          </div>
          <p className="text-sm font-medium text-white italic min-h-[1.5rem]">
            {transcript || 'Say something...'}
          </p>
          <p className="text-[10px] text-indigo-300 font-sans">
            {micState === 'listening' ? 'Click mic icon again to pause and load transcript.' : 'Formatting speech structures.'}
          </p>
        </div>
      )}

      {/* Main Bar Content */}
      <div className="flex items-end space-x-3.5 max-w-4xl mx-auto">
        {/* Voice Trigger button */}
        <button
          id="speech-mic-button"
          onClick={handleMicClick}
          disabled={isDisabled || micState === 'processing'}
          title={micState === 'listening' ? 'Stop listening' : 'Start voice transcription'}
          className={`flex-shrink-0 flex items-center justify-center w-11 h-11 rounded-xl transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 ${
            micState === 'listening'
              ? 'bg-rose-500 hover:bg-rose-600 text-white animate-pulse ring-4 ring-rose-100 focus:ring-rose-400'
              : micState === 'processing'
              ? 'bg-amber-100 text-amber-600 border border-amber-200'
              : 'bg-gray-50 hover:bg-gray-100 text-gray-500 hover:text-indigo-600 border border-gray-150 focus:ring-indigo-300'
          }`}
        >
          {micState === 'listening' ? (
            <MicOff className="w-5 h-5" />
          ) : micState === 'processing' ? (
            <RefreshCw className="w-5 h-5 animate-spin" />
          ) : (
            <Mic className="w-5 h-5" />
          )}
        </button>

        {/* Input Text Box */}
        <div className="flex-1 relative flex items-center bg-gray-50 hover:bg-gray-100/75 border border-gray-150 rounded-xl transition-all duration-200 focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-500 pr-3">
          <textarea
            id="chat-textarea-input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isDisabled || micState !== 'idle'}
            placeholder={
              isDisabled
                ? 'Assistant is crafting responses...'
                : 'Message your assistant (e.g. Schedule team lunch)...'
            }
            rows={1}
            className="w-full bg-transparent outline-none border-none py-3 pl-4 pr-1.5 text-sm font-sans text-gray-800 placeholder-gray-400 resize-none max-h-32 min-h-[44px]"
            style={{ height: 'auto' }}
          />
          <div className="flex-shrink-0 text-[10px] text-gray-400 font-mono px-1 flex items-center space-x-1 border border-gray-200 bg-white rounded-md h-5">
            <span>Enter</span>
            <CornerDownLeft className="w-2.5 h-2.5" />
          </div>
        </div>

        {/* Submit button */}
        <button
          id="chat-submit-button"
          onClick={handleSend}
          disabled={isDisabled || !text.trim() || micState !== 'idle'}
          className="flex-shrink-0 flex items-center justify-center w-11 h-11 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-100 text-white disabled:text-gray-400 font-sans shadow-xs hover:shadow-md transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          <Send className="w-4.5 h-4.5" />
        </button>
      </div>

      <div className="max-w-4xl mx-auto flex items-center justify-between text-[11px] text-gray-400 font-sans px-1">
        <span className="flex items-center space-x-1.5">
          <Sparkles className="w-3 h-3 text-indigo-400" />
          <span>Local Mock Engine active • No server latency</span>
        </span>
        <span>Supports multi-step events and list structures</span>
      </div>
    </div>
  );
}
