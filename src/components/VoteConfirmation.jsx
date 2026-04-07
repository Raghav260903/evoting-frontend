import React from 'react';

export function VoteConfirmation({ candidate, voter, onContinue }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-green-950 to-slate-900 flex items-center justify-center p-6">
      <div className="w-full max-w-2xl">
        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-8 shadow-2xl">
          {/* Success Icon */}
          <div className="text-center mb-8">
            <div className="w-32 h-32 bg-gradient-to-br from-green-500 to-emerald-400 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce">
              <span className="text-6xl">✓</span>
            </div>
            <h2 className="text-4xl font-black text-white mb-2">Vote Recorded Successfully!</h2>
            <p className="text-green-200 text-lg">Your vote has been securely cast and counted</p>
          </div>

          {/* Confirmation Details */}
          <div className="bg-white/10 border border-white/20 rounded-2xl p-6 mb-8 space-y-4">
            <div className="flex justify-between items-center pb-4 border-b border-white/20">
              <span className="text-gray-300">Candidate:</span>
              <span className="text-white font-bold text-lg">{candidate.name}</span>
            </div>
            
            <div className="flex justify-between items-center pb-4 border-b border-white/20">
              <span className="text-gray-300">Party:</span>
              <span className="text-white font-bold">{candidate.party}</span>
            </div>

            {candidate.partySymbol && (
  <div className="flex justify-between items-center pb-4 border-b border-white/20">
    <span className="text-gray-300">Party Symbol:</span>
    <span className="text-4xl">{candidate.partySymbol}</span>
  </div>
)}
            
            <div className="flex justify-between items-center pb-4 border-b border-white/20">
              <span className="text-gray-300">Voter ID:</span>
              <span className="text-green-300 font-mono">{voter.voterId}</span>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-gray-300">Time:</span>
              <span className="text-white font-mono">{new Date().toLocaleTimeString()}</span>
            </div>
          </div>

          {/* Security Info */}
          <div className="bg-blue-500/20 border border-blue-500/50 rounded-xl p-4 mb-8">
            <div className="flex gap-3">
              <span className="text-2xl">🔐</span>
              <div>
                <p className="text-blue-200 font-semibold mb-1">Your vote is secure and encrypted</p>
                <p className="text-blue-300 text-sm">This vote cannot be changed or tracked back to you. Your privacy is protected.</p>
              </div>
            </div>
          </div>

          {/* Messages */}
          <div className="space-y-3 mb-8">
            <div className="flex items-center gap-3 text-green-200">
              <span>✓</span>
              <span>Vote encrypted and stored securely</span>
            </div>
            <div className="flex items-center gap-3 text-green-200">
              <span>✓</span>
              <span>Biometric authentication verified</span>
            </div>
            <div className="flex items-center gap-3 text-green-200">
              <span>✓</span>
              <span>Confirmation email sent to your registered email</span>
            </div>
          </div>

          {/* Buttons */}
          <button
            onClick={onContinue}
            className="w-full py-4 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white font-bold rounded-xl transition-all duration-300 hover:scale-105 mb-3"
          >
            Return to Home
          </button>
          
          <p className="text-center text-gray-400 text-sm">
            Thank you for participating in democracy!
          </p>
        </div>
      </div>
    </div>
  );
}
