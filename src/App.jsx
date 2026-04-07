import React, { useState, useEffect, useRef } from 'react';
import { VoteConfirmation } from './components/VoteConfirmation';

// ============================================
// SIMPLE MOCK DATABASE
// ============================================
const mockDB = {
  admins: [{ username: 'admin', password: 'admin123', role: 'admin' }],
  voters: [
    {
      voterId: 'V123456',
      phone: '+1234567890',
      name: 'John Doe',
      age: 35,
      email: 'john@example.com',
      aadharNumber: '1234 5678 9012',
      address: '123 Main Street',
      location: 'New Delhi',
      marriedStatus: 'Single'
    }
  ],
  candidates: [
    { id: 1, name: 'Candidate A', party: 'Progressive Party', partySymbol: '🎯', votes: 0 },
    { id: 2, name: 'Candidate B', party: 'Unity Alliance', partySymbol: '✊', votes: 0 },
    { id: 3, name: 'Candidate C', party: 'Freedom Front', partySymbol: '⭐', votes: 0 }
  ],
  votes: []
};

// ============================================
// HOME PAGE
// ============================================
function HomePage({ onNavigate }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 text-white">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-900/20 via-transparent to-transparent"></div>

      <div className="relative z-10">
        <nav className="container mx-auto px-6 py-8 flex justify-between items-center">
          <h1 className="text-3xl font-black tracking-tight">
            <span className="text-blue-400">SECURE</span>VOTE
          </h1>
          <button
            onClick={() => onNavigate('login')}
            className="px-8 py-3 bg-blue-600 hover:bg-blue-500 rounded-lg font-semibold transition-all duration-300 hover:scale-105 hover:shadow-lg hover:shadow-blue-500/50"
          >
            Login
          </button>
        </nav>

        <main className="container mx-auto px-6 py-20">
          <div className="max-w-4xl mx-auto text-center">
            <div className="mb-8 inline-block">
              <div className="w-32 h-32 mx-auto bg-gradient-to-br from-blue-500 to-cyan-400 rounded-full flex items-center justify-center shadow-2xl shadow-blue-500/50 animate-pulse">
                <svg className="w-16 h-16 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                  <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                </svg>
              </div>
            </div>

            <h2 className="text-6xl md:text-7xl font-black mb-6 leading-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-blue-100 to-cyan-200">
              Your Vote,<br />Your Voice
            </h2>

            <p className="text-xl md:text-2xl text-blue-200 mb-12 max-w-2xl mx-auto leading-relaxed">
              Experience the future of democracy with our secure, transparent, and accessible e-voting platform
            </p>

            <div className="grid md:grid-cols-3 gap-6 mb-16">
              {[
                { title: 'Biometric Security', desc: 'Iris & fingerprint authentication', icon: '🔐' },
                { title: 'Real-time Results', desc: 'Live vote counting & analytics', icon: '📊' },
                { title: 'OTP Verification', desc: 'Multi-layer authentication', icon: '📱' }
              ].map((feature, idx) => (
                <div
                  key={idx}
                  className="bg-white/5 border border-white/10 rounded-2xl p-8 hover:bg-white/10 transition-all duration-300 hover:scale-105 hover:shadow-xl"
                >
                  <div className="text-5xl mb-4">{feature.icon}</div>
                  <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                  <p className="text-blue-200">{feature.desc}</p>
                </div>
              ))}
            </div>

            <button
              onClick={() => onNavigate('login')}
              className="px-12 py-5 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 rounded-xl font-bold text-lg transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-blue-500/50"
            >
              Get Started →
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}

// ============================================
// LOGIN PAGE
// ============================================
function LoginPage({ onLogin, onNavigate }) {
  const [loginType, setLoginType] = useState('voter');
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    voterId: '',
    email: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otpMessage, setOtpMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (loginType === 'admin') {
      const admin = mockDB.admins.find(
        (a) =>
          a.username === formData.username.trim() &&
          a.password === formData.password.trim()
      );

      if (admin) {
        setLoading(false);
        onLogin({ ...admin, role: 'admin' });
      } else {
        setError('Invalid admin credentials');
        setLoading(false);
      }
      return;
    }

    let voters = [];

    try {
      const response = await fetch('https://evoting-backend-xm0v.onrender.com/api/voters');
      if (!response.ok) throw new Error('Failed to fetch voters');
      voters = await response.json();
    } catch (err) {
      console.error('Login fetch error:', err);
      setError('Server problem. Try again.');
      setLoading(false);
      return;
    }

    const voter = voters.find(
      (v) =>
        String(v.email).trim() === String(formData.email).trim() &&
        String(v.voterId).trim() === String(formData.voterId).trim()
    );

    if (!voter) {
      setError('Invalid voter credentials');
      setLoading(false);
      return;
    }

    try {
      const checkResponse = await fetch(`https://evoting-backend-xm0v.onrender.com/api/votes/check/${voter.voterId}`);
      if (!checkResponse.ok) throw new Error('Failed to check vote status');

      const alreadyVoted = await checkResponse.json();

      if (alreadyVoted) {
        setError('You have already voted.');
        setLoading(false);
        return;
      }
    } catch (err) {
      console.error('Vote check error:', err);
      setError('Server problem. Try again.');
      setLoading(false);
      return;
    }

    try {
      const otpResponse = await fetch('https://evoting-backend-xm0v.onrender.com/api/otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: formData.email })
      });

      if (!otpResponse.ok) {
        setError('Failed to send OTP');
        setLoading(false);
        return;
      }

      setOtpSent(true);
      setOtpMessage(`✓ OTP sent to ${formData.email}`);
      setLoading(false);

      setTimeout(() => {
        onLogin({ ...voter, role: 'voter' });
      }, 1500);
    } catch (err) {
      console.error('OTP send error:', err);
      setError('Failed to send OTP');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-900 flex items-center justify-center p-6">
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0icmdiYSgyNTUsMjU1LDI1NSwwLjAzKSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-20"></div>

      <div className="relative z-10 w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-black text-white mb-2">
            <span className="text-purple-400">SECURE</span>VOTE
          </h1>
          <p className="text-purple-200">Access Your Account</p>
        </div>

        <div className="bg-white/10 border border-white/20 rounded-3xl p-8 shadow-2xl">
          <div className="flex gap-2 mb-8 bg-black/20 rounded-xl p-1">
            <button
              type="button"
              onClick={() => {
                setLoginType('voter');
                setError('');
              }}
              className={`flex-1 py-3 rounded-lg font-semibold transition-all duration-300 ${
                loginType === 'voter'
                  ? 'bg-purple-600 text-white shadow-lg'
                  : 'text-purple-200 hover:text-white'
              }`}
            >
              Voter Login
            </button>
            <button
              type="button"
              onClick={() => {
                setLoginType('admin');
                setError('');
              }}
              className={`flex-1 py-3 rounded-lg font-semibold transition-all duration-300 ${
                loginType === 'admin'
                  ? 'bg-purple-600 text-white shadow-lg'
                  : 'text-purple-200 hover:text-white'
              }`}
            >
              Admin Login
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {loginType === 'admin' ? (
              <>
                

                <div>
                  <label className="block text-purple-200 mb-2 font-semibold">Username</label>
                  <input
                    type="text"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                    placeholder="Enter username"
                    required
                  />
                </div>

                <div>
                  <label className="block text-purple-200 mb-2 font-semibold">Password</label>
                  <input
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                    placeholder="Enter password"
                    required
                  />
                </div>
              </>
            ) : (
              <>
                

                <div>
                  <label className="block text-purple-200 mb-2 font-semibold">Voter ID</label>
                  <input
                    type="text"
                    value={formData.voterId}
                    onChange={(e) => setFormData({ ...formData, voterId: e.target.value })}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                    placeholder="Enter voter ID"
                    required
                  />
                </div>

                <div>
                  <label className="block text-purple-200 mb-2 font-semibold">Email Address</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                    placeholder="Enter email address"
                    required
                  />
                </div>
              </>
            )}

            {error && (
              <div className="bg-red-500/20 border border-red-500/50 text-red-200 px-4 py-3 rounded-xl mb-4">
                {error}
              </div>
            )}

            {otpSent && (
              <div className="bg-green-500/20 border border-green-500/50 text-green-200 px-4 py-3 rounded-xl mb-4 flex items-center gap-3">
                <span className="text-xl">✓</span>
                <div>
                  <p className="font-semibold">OTP Sent Successfully</p>
                  <p className="text-sm">{otpMessage}</p>
                  <p className="text-xs mt-1 opacity-75">Redirecting to verification...</p>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || otpSent}
              className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-bold rounded-xl transition-all duration-300 hover:scale-105 hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="inline-block animate-spin">⚙️</span>
                  Sending OTP...
                </span>
              ) : otpSent ? (
                'OTP Sent! Loading...'
              ) : (
                'Login'
              )}
            </button>
          </form>

          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="w-full mt-4 text-purple-300 hover:text-white transition-colors"
          >
            ← Back to Home
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================
// OTP VERIFICATION
// ============================================
function OTPVerification({ user, onVerified, onBack }) {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendCountdown, setResendCountdown] = useState(0);
  const inputRefs = useRef([]);

  useEffect(() => {
    let timer;
    if (resendCountdown > 0) {
      timer = setTimeout(() => setResendCountdown(resendCountdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [resendCountdown]);

  const handleChange = (index, value) => {
    if (value.length > 1) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleResendOTP = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch('https://evoting-backend-xm0v.onrender.com/api/otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: user.email })
      });

      if (response.ok) {
        setResendCountdown(60);
      } else {
        setError('Failed to resend OTP. Try again.');
      }
    } catch (err) {
      console.error('Resend OTP error:', err);
      setError('Failed to resend OTP. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    const otpCode = otp.join('');

    if (otpCode.length !== 6) {
      setError('Please enter complete OTP');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch('https://evoting-backend-xm0v.onrender.com/api/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: user.email,
          otp: otpCode
        })
      });

      const result = await response.json();

      if (result === true || result.success === true) {
        onVerified();
      } else {
        setError('Invalid OTP');
      }
    } catch (err) {
      console.error('OTP verify error:', err);
      setError('Something went wrong while verifying OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="bg-white/10 border border-white/20 rounded-3xl p-8 shadow-2xl">
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-4xl">📱</span>
            </div>
            <h2 className="text-3xl font-black text-white mb-2">Verify Your OTP</h2>
            <p className="text-indigo-200">Enter the code sent to</p>
            <p className="text-indigo-300 font-semibold">{user.email}</p>
            <p className="text-indigo-300 text-xs mt-3 opacity-75">✓ OTP sent to your registered email</p>
          </div>

          <div className="bg-indigo-500/20 border border-indigo-500/50 rounded-xl p-3 mb-6 text-center">
            <p className="text-indigo-200 text-sm">
              Check your email immediately for the 6-digit code
            </p>
          </div>

          <div className="flex gap-3 justify-center mb-6">
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={(el) => (inputRefs.current[index] = el)}
                type="text"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                disabled={loading}
                className="w-14 h-14 text-center text-2xl font-bold bg-white/10 border-2 border-white/20 rounded-xl text-white focus:border-indigo-500 focus:outline-none transition-all disabled:opacity-50"
              />
            ))}
          </div>

          {error && (
            <div className="bg-red-500/20 border border-red-500/50 text-red-200 px-4 py-3 rounded-xl mb-4 text-center text-sm">
              {error}
            </div>
          )}

          <button
            onClick={handleVerify}
            disabled={loading}
            className="w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold rounded-xl transition-all duration-300 hover:scale-105 disabled:opacity-50 mb-3"
          >
            {loading ? 'Verifying...' : 'Verify OTP'}
          </button>

          <div className="text-center mb-3">
            <p className="text-gray-300 text-sm">Didn't receive code?</p>
            <button
              type="button"
              onClick={handleResendOTP}
              disabled={resendCountdown > 0 || loading}
              className="text-indigo-400 hover:text-indigo-300 text-sm font-semibold mt-1 disabled:opacity-50"
            >
              {resendCountdown > 0 ? `Resend in ${resendCountdown}s` : 'Resend OTP'}
            </button>
          </div>

          <button
            onClick={onBack}
            disabled={loading}
            className="w-full text-indigo-300 hover:text-white transition-colors disabled:opacity-50"
          >
            ← Back
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================
// BIOMETRIC VERIFICATION
// ============================================
function BiometricVerification({ onVerified, onBack }) {
  const [step, setStep] = useState('iris');
  const [irisScanned, setIrisScanned] = useState(false);
  const [fingerprintScanned, setFingerprintScanned] = useState(false);
  const [scanning, setScanning] = useState(false);
  const videoRef = useRef(null);
  const [cameraStream, setCameraStream] = useState(null);
  const [cameraOn, setCameraOn] = useState(false);

  const startCamera = async () => {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    setCameraStream(stream);
    setCameraOn(true);

    setTimeout(() => {
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    }, 100);
  } catch (err) {
    console.error("Camera error:", err);
    alert("Unable to access camera");
  }
};

const stopCamera = () => {
  if (cameraStream) {
    cameraStream.getTracks().forEach((track) => track.stop());
  }

  if (videoRef.current) {
    videoRef.current.srcObject = null;
  }

  setCameraOn(false);
  setCameraStream(null);
};

  const handleScan = (type) => {
  setScanning(true);

  setTimeout(() => {

    if (type === 'iris') {
      setIrisScanned(true);
      stopCamera(); // 👈 camera close
      setStep('fingerprint');
    } else {
      setFingerprintScanned(true);
      setTimeout(() => onVerified(), 500);
    }

    setScanning(false);

  }, 2000);
};

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-cyan-950 to-slate-900 flex items-center justify-center p-6">
      <div className="w-full max-w-2xl">
        <div className="bg-white/10 border border-white/20 rounded-3xl p-8 shadow-2xl">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-black text-white mb-2">Biometric Verification</h2>
            <p className="text-cyan-200">Secure authentication to protect your vote</p>
          </div>

          <div className="flex justify-center gap-4 mb-8">
            <div
              className={`flex items-center gap-2 px-4 py-2 rounded-full ${
                irisScanned ? 'bg-green-500/20 border-green-500' : 'bg-white/10 border-white/20'
              } border`}
            >
              <div className={`w-3 h-3 rounded-full ${irisScanned ? 'bg-green-500' : 'bg-white/50'}`}></div>
              <span className="text-white font-semibold">Iris Scan</span>
            </div>

            <div
              className={`flex items-center gap-2 px-4 py-2 rounded-full ${
                fingerprintScanned ? 'bg-green-500/20 border-green-500' : 'bg-white/10 border-white/20'
              } border`}
            >
              <div className={`w-3 h-3 rounded-full ${fingerprintScanned ? 'bg-green-500' : 'bg-white/50'}`}></div>
              <span className="text-white font-semibold">Fingerprint</span>
            </div>
          </div>

          {step === 'iris' && (
            <div className="text-center">
              <div className="w-64 h-64 mx-auto bg-gradient-to-br from-cyan-500/20 to-blue-500/20 rounded-full flex items-center justify-center mb-6 border-4 border-cyan-500/50 relative overflow-hidden">

  {cameraOn ? (
    <video
      ref={videoRef}
      autoPlay
      playsInline
      muted
      className="w-full h-full object-cover rounded-full"
    />
  ) : (
    <span className="text-8xl relative z-10">👁️</span>
  )}

  {scanning && (
    <div className="absolute inset-0 flex items-center justify-center z-20">
      <div className="w-32 h-32 border-4 border-cyan-400 rounded-full animate-ping"></div>
    </div>
  )}

</div>

              <h3 className="text-2xl font-bold text-white mb-4">Iris Scan</h3>
              <p className="text-cyan-200 mb-6">Look directly at the camera</p>

              <div className="flex justify-center gap-4">

  <button
    onClick={startCamera}
    disabled={cameraOn}
    className="px-8 py-4 bg-purple-600 text-white rounded-xl"
  >
    {cameraOn ? "Camera On" : "Open Camera"}
  </button>

  <button
    onClick={() => handleScan('iris')}
    disabled={!cameraOn || scanning}
    className="px-8 py-4 bg-cyan-600 text-white rounded-xl"
  >
    {scanning ? "Scanning..." : "Start Iris Scan"}
  </button>

</div>
            </div>
          )}

          {step === 'fingerprint' && (
            <div className="text-center">
              <div className="w-64 h-64 mx-auto bg-gradient-to-br from-green-500/20 to-emerald-500/20 rounded-full flex items-center justify-center mb-6 border-4 border-green-500/50">
                <span className="text-8xl">👆</span>
              </div>

              <h3 className="text-2xl font-bold text-white mb-4">Fingerprint Scan</h3>
              <p className="text-green-200 mb-6">Place your finger on the scanner</p>

              <button
                onClick={() => handleScan('fingerprint')}
                disabled={scanning}
                className="px-8 py-4 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white font-bold rounded-xl transition-all duration-300 hover:scale-105 disabled:opacity-50"
              >
                {scanning ? 'Scanning...' : 'Start Fingerprint Scan'}
              </button>
            </div>
          )}

          <button
            onClick={onBack}
            className="w-full mt-6 text-cyan-300 hover:text-white transition-colors"
          >
            ← Back
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================
// VOTER PORTAL
// ============================================
function VoterPortal({ user, onLogout }) {
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [voteCast, setVoteCast] = useState(false);
  const [selectedCandidateData, setSelectedCandidateData] = useState(null);
  const [candidates, setCandidates] = useState([]);

  useEffect(() => {
    const fetchCandidates = async () => {
      try {
        const res = await fetch('https://evoting-backend-xm0v.onrender.com/api/candidates');
        if (!res.ok) throw new Error('Failed to fetch candidates');
        const data = await res.json();
        setCandidates(data);
      } catch (err) {
        console.error('Candidates fetch error:', err);
      }
    };

    fetchCandidates();
  }, []);

  const handleVote = async () => {
    if (!selectedCandidate) return;

    const candidate = candidates.find((c) => c.id === selectedCandidate);
    if (!candidate) return;

    try {
      const response = await fetch('https://evoting-backend-xm0v.onrender.com/api/votes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          voterId: user.voterId,
          candidateId: String(selectedCandidate)
        })
      });

      const result = await response.text();

      if (result === 'You have already voted') {
        alert(result);
        return;
      }

      if (result === 'Invalid voter or candidate') {
        alert(result);
        return;
      }

      setSelectedCandidateData(candidate);
      setVoteCast(true);
    } catch (err) {
      console.error('Vote error:', err);
      alert('Vote failed');
    }
  };

  if (voteCast) {
    return (
      <VoteConfirmation
        candidate={selectedCandidateData}
        voter={user}
        onContinue={onLogout}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 p-6">
      <div className="container mx-auto max-w-6xl">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-black text-white">
            <span className="text-blue-400">SECURE</span>VOTE
          </h1>
          <button
            onClick={onLogout}
            className="px-6 py-3 bg-red-600 hover:bg-red-500 text-white font-semibold rounded-lg transition-all"
          >
            Logout
          </button>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="md:col-span-1 bg-white/10 border border-white/20 rounded-2xl p-6">
            <h3 className="text-xl font-bold text-white mb-4">Voter Profile</h3>

            <div className="text-center mb-4">
              <div className="w-32 h-32 rounded-full mx-auto mb-4 border-4 border-blue-500 bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center">
                <span className="text-5xl text-white font-black">
                  {user.name.split(' ').map((n) => n[0]).join('')}
                </span>
              </div>
              <h4 className="text-2xl font-bold text-white">{user.name}</h4>
              <p className="text-blue-200">ID: {user.voterId}</p>
            </div>

            <div className="space-y-3 text-sm text-white">
              <div>
                <p className="text-blue-200 font-semibold">Age:</p>
                <p>{user.age}</p>
              </div>
              <div>
                <p className="text-blue-200 font-semibold">Phone:</p>
                <p>{user.phone}</p>
              </div>
              <div>
                <p className="text-blue-200 font-semibold">Aadhar Number:</p>
                <p className="font-mono">{user.aadharNumber}</p>
              </div>
              <div>
                <p className="text-blue-200 font-semibold">Address:</p>
                <p>{user.address}</p>
              </div>
              <div>
                <p className="text-blue-200 font-semibold">Location:</p>
                <p>{user.location}</p>
              </div>
              <div>
                <p className="text-blue-200 font-semibold">Marital Status:</p>
                <p>{user.marriedStatus}</p>
              </div>
              <div className="mt-4 p-3 bg-green-500/20 border border-green-500 rounded-lg">
                <p className="text-green-200 font-semibold">✓ Verified Voter</p>
              </div>
            </div>
          </div>

          <div className="md:col-span-2 bg-white/10 border border-white/20 rounded-2xl p-6">
            <h3 className="text-2xl font-bold text-white mb-6">Cast Your Vote</h3>

            <div className="space-y-4">
              {candidates.map((candidate) => (
                <div
                  key={candidate.id}
                  onClick={() => setSelectedCandidate(candidate.id)}
                  className={`flex items-center gap-6 p-6 rounded-2xl cursor-pointer transition-all duration-300 ${
                    selectedCandidate === candidate.id
                      ? 'bg-blue-500/30 border-2 border-blue-500 scale-105'
                      : 'bg-white/5 border border-white/10 hover:bg-white/10'
                  }`}
                >
                  <div className="w-24 h-24 rounded-xl bg-gradient-to-br from-fuchsia-500 to-pink-500 flex items-center justify-center shadow-lg">
  <span className="text-4xl font-black text-white">
    {candidate.candidateName?.[0] || "C"}
  </span>
</div>

<div className="flex-1">
  <h4 className="text-2xl font-bold text-white">{candidate.candidateName}</h4>
</div>

                  <div
                    className={`w-8 h-8 rounded-full border-2 flex items-center justify-center ${
                      selectedCandidate === candidate.id
                        ? 'border-blue-500 bg-blue-500'
                        : 'border-white/30'
                    }`}
                  >
                    {selectedCandidate === candidate.id && <span className="text-white">✓</span>}
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={handleVote}
              disabled={!selectedCandidate}
              className="w-full mt-6 py-4 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-bold rounded-xl transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed text-lg"
            >
              Confirm Vote
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================
// ADMIN DASHBOARD
// ============================================
function AdminDashboard({ onLogout }) {
  const [activeTab, setActiveTab] = useState('results');
  const [results, setResults] = useState([]);
  const [voterCount, setVoterCount] = useState(0);
  const [loadingResults, setLoadingResults] = useState(true);

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const res = await fetch('https://evoting-backend-xm0v.onrender.com/api/votes/results');
        if (!res.ok) throw new Error('Failed to fetch results');
        const data = await res.json();
        setResults(data);
      } catch (err) {
        console.error('Results fetch error:', err);
      } finally {
        setLoadingResults(false);
      }
    };

    const fetchVoterCountLater = async () => {
      try {
        const res = await fetch('https://evoting-backend-xm0v.onrender.com/api/voters');
        if (!res.ok) throw new Error('Failed to fetch voters');
        const data = await res.json();
        setVoterCount(data.length);
      } catch (err) {
        console.error('Voter count fetch error:', err);
      }
    };

    fetchResults();

    const timer = setTimeout(() => {
      fetchVoterCountLater();
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  const [voterForm, setVoterForm] = useState({
    name: '',
    age: '',
    phone: '',
    email: '',
    voterId: '',
    aadharNumber: '',
    address: '',
    location: '',
    marriedStatus: ''
  });

  const [candidateForm, setCandidateForm] = useState({
    name: '',
    party: '',
    partySymbol: null,
    partySymbolPreview: null
  });

  const handleAddVoter = async (e) => {
    e.preventDefault();

    const newVoterId = 'V' + Date.now();

    const voterData = {
      ...voterForm,
      voterId: newVoterId,
      otpVerified: true,
      biometricVerified: true,
      hasVoted: false
    };

    try {
      const response = await fetch('https://evoting-backend-xm0v.onrender.com/api/voters', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(voterData)
      });

      if (!response.ok) throw new Error('Failed to add voter');

      const savedVoter = await response.json();

      alert(`Voter added! Voter ID: ${savedVoter.voterId}`);
      setVoterCount((prev) => prev + 1);

      setVoterForm({
        name: '',
        age: '',
        phone: '',
        email: '',
        voterId: '',
        aadharNumber: '',
        address: '',
        location: '',
        marriedStatus: ''
      });
    } catch (err) {
      console.error('Add voter error:', err);
      alert('Failed to add voter');
    }
  };

  const handleAddCandidate = async (e) => {
    e.preventDefault();

    const { partySymbolPreview, ...candidateData } = candidateForm;

    try {
      const response = await fetch('https://evoting-backend-xm0v.onrender.com/api/candidates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(candidateData)
      });

      if (!response.ok) throw new Error('Failed to add candidate');

      const savedCandidate = await response.json();

      alert('Candidate added successfully!');
      setResults((prev) => [...prev, { ...savedCandidate, votes: 0 }]);

      setCandidateForm({
        name: '',
        party: '',
        partySymbol: null,
        partySymbolPreview: null
      });
    } catch (err) {
      console.error('Add candidate error:', err);
      alert('Failed to add candidate');
    }
  };

  const totalVotes = results.reduce((sum, c) => sum + c.votes, 0);

  const sortedResults = [...results]
    .map((c) => ({
      ...c,
      percentage: totalVotes > 0 ? ((c.votes / totalVotes) * 100).toFixed(1) : 0
    }))
    .sort((a, b) => b.votes - a.votes);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-900">
      <nav className="bg-black/30 border-b border-white/10">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-black text-white">
            <span className="text-purple-400">ADMIN</span> DASHBOARD
          </h1>
          <button
            onClick={onLogout}
            className="px-6 py-2 bg-red-600 hover:bg-red-500 text-white font-semibold rounded-lg transition-all"
          >
            Logout
          </button>
        </div>
      </nav>

      <div className="container mx-auto px-6 py-8">
        <div className="flex gap-4 mb-6">
          {['results', 'add-voter', 'add-candidate'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 rounded-lg font-semibold transition-all ${
                activeTab === tab
                  ? 'bg-purple-600 text-white'
                  : 'bg-white/10 text-purple-200 hover:bg-white/20'
              }`}
            >
              {tab === 'results' && 'View Results'}
              {tab === 'add-voter' && 'Add Voter'}
              {tab === 'add-candidate' && 'Add Candidate'}
            </button>
          ))}
        </div>

        {activeTab === 'results' && (
          <div className="bg-white/10 border border-white/20 rounded-2xl p-8">
            <h2 className="text-3xl font-black text-white mb-6">Election Results</h2>

            {loadingResults ? (
              <p className="text-purple-200">Loading results...</p>
            ) : (
              <>
                <div className="space-y-4">
                  {sortedResults.map((candidate, index) => (
                    <div key={candidate.id} className="bg-white/5 border border-white/10 rounded-xl p-6">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          {candidate.partySymbol && (
                            <div className="w-16 h-16 bg-white/10 rounded-lg flex items-center justify-center border border-white/20">
                              <span className="text-3xl">{candidate.partySymbol}</span>
                            </div>
                          )}
                          <div>
                            <h3 className="text-2xl font-bold text-white">
                              {index + 1}. {candidate.candidateName}
                            </h3>
                            <p className="text-purple-200">{candidate.party}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-3xl font-black text-white">{candidate.votes}</div>
                          <div className="text-purple-200">votes</div>
                        </div>
                      </div>

                      <div className="relative h-4 bg-black/30 rounded-full overflow-hidden">
                        <div
                          className="absolute h-full bg-gradient-to-r from-purple-600 to-pink-600 rounded-full transition-all duration-1000"
                          style={{ width: `${candidate.percentage}%` }}
                        ></div>
                      </div>

                      <div className="mt-2 text-right text-purple-200 font-semibold">
                        {candidate.percentage}%
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-8 grid md:grid-cols-3 gap-4">
                  <div className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border border-blue-500/50 rounded-xl p-6">
                    <div className="text-4xl font-black text-white mb-2">{totalVotes}</div>
                    <div className="text-blue-200">Total Votes</div>
                  </div>

                  <div className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-500/50 rounded-xl p-6">
                    <div className="text-4xl font-black text-white mb-2">{results.length}</div>
                    <div className="text-purple-200">Candidates</div>
                  </div>

                  <div className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border border-green-500/50 rounded-xl p-6">
                    <div className="text-4xl font-black text-white mb-2">{voterCount}</div>
                    <div className="text-green-200">Registered Voters</div>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {activeTab === 'add-voter' && (
          <div className="bg-white/10 border border-white/20 rounded-2xl p-8">
            <h2 className="text-3xl font-black text-white mb-6">Add New Voter</h2>

            <form onSubmit={handleAddVoter} className="space-y-5">
              <div className="grid md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-purple-200 mb-2 font-semibold">Full Name</label>
                  <input
                    type="text"
                    value={voterForm.name}
                    onChange={(e) => setVoterForm({ ...voterForm, name: e.target.value })}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="Enter full name"
                    required
                  />
                </div>

                <div>
                  <label className="block text-purple-200 mb-2 font-semibold">Age</label>
                  <input
                    type="number"
                    value={voterForm.age}
                    onChange={(e) => setVoterForm({ ...voterForm, age: e.target.value })}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="Enter age"
                    required
                  />
                </div>

                <div>
                  <label className="block text-purple-200 mb-2 font-semibold">Phone Number</label>
                  <input
                    type="tel"
                    value={voterForm.phone}
                    onChange={(e) => setVoterForm({ ...voterForm, phone: e.target.value })}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="Enter phone number"
                    required
                  />
                </div>

                <div>
                  <label className="block text-purple-200 mb-2 font-semibold">Email Address</label>
                  <input
                    type="email"
                    value={voterForm.email}
                    onChange={(e) => setVoterForm({ ...voterForm, email: e.target.value })}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="Enter email address"
                    required
                  />
                </div>

                <div>
                  <label className="block text-purple-200 mb-2 font-semibold">Aadhar Number</label>
                  <input
                    type="text"
                    value={voterForm.aadharNumber}
                    onChange={(e) => setVoterForm({ ...voterForm, aadharNumber: e.target.value })}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="Enter Aadhar number"
                    required
                  />
                </div>

                <div>
                  <label className="block text-purple-200 mb-2 font-semibold">Address</label>
                  <input
                    type="text"
                    value={voterForm.address}
                    onChange={(e) => setVoterForm({ ...voterForm, address: e.target.value })}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="Enter address"
                    required
                  />
                </div>

                <div>
                  <label className="block text-purple-200 mb-2 font-semibold">Location</label>
                  <input
                    type="text"
                    value={voterForm.location}
                    onChange={(e) => setVoterForm({ ...voterForm, location: e.target.value })}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="Enter location (city/district)"
                    required
                  />
                </div>

                <div>
                  <label className="block text-purple-200 mb-2 font-semibold">Marital Status</label>
                  <select
                    value={voterForm.marriedStatus}
                    onChange={(e) => setVoterForm({ ...voterForm, marriedStatus: e.target.value })}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    required
                  >
                    <option value="" className="bg-slate-900">Select marital status</option>
                    <option value="Single" className="bg-slate-900">Single</option>
                    <option value="Married" className="bg-slate-900">Married</option>
                    <option value="Divorced" className="bg-slate-900">Divorced</option>
                    <option value="Widowed" className="bg-slate-900">Widowed</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-bold rounded-xl transition-all duration-300 hover:scale-105"
              >
                Add Voter
              </button>
            </form>
          </div>
        )}

        {activeTab === 'add-candidate' && (
          <div className="bg-white/10 border border-white/20 rounded-2xl p-8">
            <h2 className="text-3xl font-black text-white mb-6">Add New Candidate</h2>

            <form onSubmit={handleAddCandidate} className="space-y-5">
              <div>
                <label className="block text-purple-200 mb-2 font-semibold">Candidate Name</label>
                <input
                  type="text"
                  value={candidateForm.name}
                  onChange={(e) => setCandidateForm({ ...candidateForm, name: e.target.value })}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Enter candidate name"
                  required
                />
              </div>

              <div>
                <label className="block text-purple-200 mb-2 font-semibold">Party Name</label>
                <input
                  type="text"
                  value={candidateForm.party}
                  onChange={(e) => setCandidateForm({ ...candidateForm, party: e.target.value })}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Enter party name"
                  required
                />
              </div>

              <div>
                <label className="block text-purple-200 mb-2 font-semibold">Party Symbol (PNG Image)</label>
                <div className="relative">
                  <input
                    type="file"
                    accept="image/png"
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = (event) => {
                          setCandidateForm({
                            ...candidateForm,
                            partySymbol: event.target.result,
                            partySymbolPreview: event.target.result
                          });
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-purple-300 focus:outline-none focus:ring-2 focus:ring-purple-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-purple-600 file:text-white hover:file:bg-purple-500"
                  />
                </div>

                {candidateForm.partySymbolPreview && (
                  <div className="mt-4 flex items-center gap-4">
                    <img
                      src={candidateForm.partySymbolPreview}
                      alt="Party Symbol Preview"
                      className="w-24 h-24 object-contain bg-white/10 rounded-xl p-2 border border-white/20"
                    />
                    <p className="text-green-300 text-sm">✓ Image selected</p>
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-bold rounded-xl transition-all duration-300 hover:scale-105"
              >
                Add Candidate
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================
// MAIN APP
// ============================================
export default function EVotingApp() {
  const [page, setPage] = useState('home');
  const [user, setUser] = useState(null);
  const [authStep, setAuthStep] = useState(null);

  const handleLogin = (userData) => {
    setUser(userData);

    if (userData.role === 'admin') {
      setPage('admin');
    } else {
      setAuthStep('otp');
    }
  };

  const handleLogout = () => {
    setUser(null);
    setPage('home');
    setAuthStep(null);
  };

  if (authStep === 'otp') {
    return (
      <OTPVerification
        user={user}
        onVerified={() => setAuthStep('biometric')}
        onBack={handleLogout}
      />
    );
  }

  if (authStep === 'biometric') {
    return (
      <BiometricVerification
        onVerified={() => {
          setAuthStep(null);
          setPage('voter');
        }}
        onBack={() => setAuthStep('otp')}
      />
    );
  }

  if (page === 'home') {
    return <HomePage onNavigate={setPage} />;
  }

  if (page === 'login') {
    return <LoginPage onLogin={handleLogin} onNavigate={setPage} />;
  }

  if (page === 'admin' && user?.role === 'admin') {
    return <AdminDashboard onLogout={handleLogout} />;
  }

  if (page === 'voter' && user?.role === 'voter') {
    return <VoterPortal user={user} onLogout={handleLogout} />;
  }

  return <HomePage onNavigate={setPage} />;
}