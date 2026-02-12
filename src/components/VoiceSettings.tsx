'use client';

import React from 'react';
import { useReader } from '@/context/ReaderContext';
import { useTextToSpeech } from '@/hooks/useTextToSpeech';
import { X } from 'lucide-react';

interface VoiceSettingsProps {
  isOpen: boolean;
  onClose: () => void;
}

export function VoiceSettings({ isOpen, onClose }: VoiceSettingsProps) {
  const { state, dispatch } = useReader();
  const { voiceSettings } = state;
  const { voices } = useTextToSpeech(voiceSettings); // Just to get voices list

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
        >
          <X className="w-6 h-6" />
        </button>

        <h2 className="text-xl font-bold mb-6 text-gray-900">Voice Settings</h2>

        <div className="space-y-6">
          {/* Voice Selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Voice</label>
            <select
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none"
              value={voiceSettings.voiceURI || ''}
              onChange={(e) => dispatch({ type: 'UPDATE_VOICE_SETTINGS', payload: { voiceURI: e.target.value } })}
            >
              <option value="">Default Voice</option>
              {voices.map((voice) => (
                <option key={voice.voiceURI} value={voice.voiceURI}>
                  {voice.name} ({voice.lang})
                </option>
              ))}
            </select>
          </div>

          {/* Speed Control */}
          <div className="space-y-2">
            <div className="flex justify-between">
                <label className="text-sm font-medium text-gray-700">Speed</label>
                <span className="text-sm text-gray-500">{voiceSettings.rate}x</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="2.0"
              step="0.1"
              value={voiceSettings.rate}
              onChange={(e) => dispatch({ type: 'UPDATE_VOICE_SETTINGS', payload: { rate: parseFloat(e.target.value) } })}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-red-600"
            />
          </div>

          {/* Pitch Control */}
          <div className="space-y-2">
            <div className="flex justify-between">
                <label className="text-sm font-medium text-gray-700">Pitch</label>
                <span className="text-sm text-gray-500">{voiceSettings.pitch}</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="2.0"
              step="0.1"
              value={voiceSettings.pitch}
              onChange={(e) => dispatch({ type: 'UPDATE_VOICE_SETTINGS', payload: { pitch: parseFloat(e.target.value) } })}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-red-600"
            />
          </div>
        </div>
        
        <div className="mt-8">
            <button
                onClick={onClose}
                className="w-full py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
            >
                Done
            </button>
        </div>
      </div>
    </div>
  );
}
