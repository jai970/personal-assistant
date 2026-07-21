import React from 'react';
import { Calendar, CheckSquare, Cloud, CloudOff, RefreshCw, Key, ShieldCheck } from 'lucide-react';

interface StatusBarProps {
  isConnected: boolean;
  onToggleConnection: () => void;
  lastSynced: Date;
  onSync: () => void;
  isSyncing: boolean;
}

export default function StatusBar({
  isConnected,
  onToggleConnection,
  lastSynced,
  onSync,
  isSyncing,
}: StatusBarProps) {
  return (
    <div
      id="status-bar-container"
      className="bg-white border-b border-gray-100 px-6 py-3 flex flex-wrap items-center justify-between gap-4 shadow-xs"
    >
      {/* Google Integration Badge */}
      <div className="flex items-center space-x-3">
        <div
          className={`relative flex items-center justify-center w-9 h-9 rounded-xl transition-all duration-300 ${
            isConnected
              ? 'bg-emerald-50 text-emerald-600 ring-2 ring-emerald-100'
              : 'bg-amber-50 text-amber-600 ring-2 ring-amber-100'
          }`}
        >
          {isConnected ? (
            <Cloud className="w-5 h-5 animate-pulse" />
          ) : (
            <CloudOff className="w-5 h-5" />
          )}
          <span
            className={`absolute top-0 right-0 block h-2.5 w-2.5 rounded-full ring-2 ring-white ${
              isConnected ? 'bg-emerald-500' : 'bg-amber-500'
            }`}
          />
        </div>

        <div>
          <div className="flex items-center space-x-2">
            <span className="font-sans font-medium text-sm text-gray-800">
              Google Workspace Link
            </span>
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium tracking-wide ${
                isConnected
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border border-amber-200'
              }`}
            >
              {isConnected ? 'Active & Synced' : 'Ready to Link'}
            </span>
          </div>
          <p className="text-xs text-gray-500 font-sans mt-0.5">
            {isConnected
              ? `Calendar & Tasks authorized • Auto-synced at ${lastSynced.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`
              : 'Sign in to unlock live Calendar events and automatic Task updates'}
          </p>
        </div>
      </div>

      {/* Connection Actions */}
      <div className="flex items-center gap-3 ml-auto">
        {isConnected && (
          <button
            id="sync-now-button"
            onClick={onSync}
            disabled={isSyncing}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 font-sans font-medium text-xs transition-colors duration-150 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-indigo-500' : ''}`} />
            <span>{isSyncing ? 'Syncing...' : 'Sync Now'}</span>
          </button>
        )}

        <button
          id="connect-google-account-btn"
          onClick={() => {
            console.log('Connecting/Disconnecting Google Workspace account...');
            onToggleConnection();
          }}
          className={`inline-flex items-center space-x-2 px-4 py-1.5 rounded-lg font-sans font-medium text-xs transition-all duration-150 shadow-xs focus:ring-2 focus:ring-offset-2 ${
            isConnected
              ? 'bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 focus:ring-rose-200'
              : 'bg-indigo-600 hover:bg-indigo-700 text-white focus:ring-indigo-300'
          }`}
        >
          {isConnected ? (
            <>
              <CloudOff className="w-3.5 h-3.5" />
              <span>Unlink Google Account</span>
            </>
          ) : (
            <>
              <Key className="w-3.5 h-3.5" />
              <span>Connect Google Account</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
