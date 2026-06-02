import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Mail, 
  Lock, 
  User, 
  ArrowRight, 
  ArrowLeft,
  AlertTriangle, 
  CheckCircle2, 
  Sparkles, 
  Loader2,
  Calculator,
  BookOpen,
  Microscope,
  Globe,
  Clock,
  Target
} from 'lucide-react';

interface AuthPageProps {
  onboardingData?: any;
  initialMode?: 'login' | 'signup';
  isFromOnboarding?: boolean;
  onSuccess: (user: any, token: string | null) => void;
  onBack: () => void;
}

export const AuthPage = ({ onboardingData, initialMode = 'signup', isFromOnboarding = false, onSuccess, onBack }: AuthPageProps) => {
  const [mode, setMode] = useState<'login' | 'signup'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [firstName, setFirstName] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [demoMode, setDemoMode] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Read onboarding details
  const { 
    level = 'intermediate', 
    timeline = '2_months', 
    subjects = ['math'], 
    time = '30_min',
    struggle = 'dont_know_start',
    improvements = []
  } = onboardingData || {};
  const subjectsArray = Array.isArray(subjects) ? subjects : ['math'];
  const primarySubject = subjectsArray[0] || 'math';
  
  const levelLabels: Record<string, string> = {
    beginner: 'Beginner',
    intermediate: 'Intermediate',
    advanced: 'Advanced'
  };
  
  const subjectLabels: Record<string, string> = {
    math: 'Math',
    reading: 'Reading',
    science: 'Science',
    social: 'Social Studies'
  };

  const timelineLabels: Record<string, string> = {
    '30_days': 'In 30 days',
    '2_months': 'In 2 months',
    '3_6_months': 'In 3–6 months',
    exploring: 'Just exploring'
  };

  const timeLabels: Record<string, string> = {
    '15_min': '15 min/day',
    '30_min': '30 min/day',
    '1_hour': '1 hour/day',
    flexible: 'Flexible schedule'
  };

  const subjectDetails: Record<string, { label: string; icon: any; color: string }> = {
    math: { label: 'Math', icon: Calculator, color: 'bg-white/10 text-brand-orange' },
    reading: { label: 'Reading', icon: BookOpen, color: 'bg-white/10 text-brand-orange' },
    science: { label: 'Science', icon: Microscope, color: 'bg-white/10 text-brand-orange' },
    social: { label: 'Social Studies', icon: Globe, color: 'bg-white/10 text-brand-orange' },
  };

  const activeSubject = subjectDetails[primarySubject] || subjectDetails.math;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const apiUrl = (import.meta as any).env?.VITE_API_URL || 'http://localhost:5000/api';
    const endpoint = mode === 'signup' ? `${apiUrl}/auth/signup` : `${apiUrl}/auth/login`;
    const payload = mode === 'signup' ? { email, password, name, firstName } : { email, password };

    try {
      // If we are already confirmed in demo mode, skip the fetch request
      if (demoMode) {
        throw new Error("Demo mode active");
      }

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Authentication failed. Please try again.');
      }

      let token = data.session?.access_token;
      let userData = data.user;

      if (mode === 'signup') {
        try {
          const loginRes = await fetch(`${apiUrl}/auth/login`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password }),
          });
          const loginData = await loginRes.json();
          if (loginRes.ok && loginData.session?.access_token) {
            token = loginData.session.access_token;
            userData = loginData.user;
          }
        } catch (loginErr) {
          console.warn("Auto-login after signup failed:", loginErr);
        }
      }

      if (!token) {
        token = 'mock_jwt_token_for_onboarding';
      }
      if (!userData) {
        userData = { email, name: name || email.split('@')[0] };
      }

      setSuccessMsg(mode === 'signup' ? 'Account created and logged in!' : 'Logged in successfully!');
      
      // Optional: sync onboarding details with backend profiles
      if (token && token !== 'mock_jwt_token_for_onboarding' && onboardingData) {
        try {
          await fetch(`${apiUrl}/users/me`, {
            method: 'PATCH',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
              name: userData.name || name || userData.email.split('@')[0],
              subjects: subjectsArray,
              plan: JSON.stringify({ level, timeline, time, struggle, improvements, firstName: firstName || userData.user_metadata?.firstName || userData.firstName || '' })
            })
          });
        } catch (syncErr) {
          console.warn("Failed to sync profile updates with backend, continuing anyway:", syncErr);
        }
      }

      setTimeout(() => {
        onSuccess(userData, token);
      }, 1000);

    } catch (err: any) {
      console.error("Authentication Request Error:", err);
      
      const errMsg = (err.message || '').toLowerCase();
      const isConnectionFailure = 
        errMsg.includes('failed to fetch') || 
        errMsg.includes('fetch failed') || 
        errMsg.includes('enotfound') ||
        errMsg.includes('connection refused') ||
        err.message === 'Demo mode active';

      // Auto fallback to Demo Mode if connection or Supabase database lookup failed
      if (isConnectionFailure) {
        setDemoMode(true);
        setError("Database server connection failed. Enabling Demo Mode for local preview...");
        
        // Mock successful demo authentication
        setTimeout(() => {
          setError(null);
          setSuccessMsg(`Welcome to Demo Mode! Authenticating with email: ${email}`);
          setTimeout(() => {
            const mockUser = { 
              id: 'demo-user-id',
              email, 
              name: name || email.split('@')[0] || 'Explorer',
              user_metadata: {
                name: name || email.split('@')[0] || 'Explorer',
                firstName: firstName || ''
              }
            };
            onSuccess(mockUser, 'demo_token_12345');
          }, 1500);
        }, 2000);
      } else {
        setError(err.message || 'An error occurred during authentication.');
        setLoading(false);
      }
    }
  };

  return (
    <div className="min-h-screen bg-bg-warm flex flex-col justify-center py-12 px-6 lg:px-8 relative overflow-hidden">
      {/* Background Gradients */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-brand-orange/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-brand-navy/5 blur-[120px] rounded-full pointer-events-none" />

      {/* Back button */}
      <div className="absolute top-6 left-6 z-20">
        <button 
          onClick={onBack} 
          className="inline-flex items-center gap-2 text-brand-navy/50 hover:text-brand-navy font-bold text-sm transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back to path
        </button>
      </div>

      <div className={`mx-auto w-full relative z-10 ${isFromOnboarding ? 'max-w-5xl' : 'max-w-xl'}`}>
        <div className={`bg-white rounded-[40px] shadow-premium border border-brand-navy/5 overflow-hidden ${isFromOnboarding ? 'grid grid-cols-1 lg:grid-cols-12' : 'flex flex-col'}`}>
          
          {/* Left / Info Panel (Dynamic details from onboarding questionnaire) */}
          {isFromOnboarding && (
            <div className="lg:col-span-5 bg-brand-navy p-8 lg:p-12 text-white flex flex-col justify-between relative overflow-hidden">
              <div className="absolute -right-20 -bottom-20 w-64 h-64 bg-brand-orange/20 blur-[80px] rounded-full pointer-events-none" />
              
              <div className="space-y-8 relative z-10">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
                    <Target className="w-5 h-5 text-brand-orange" />
                  </div>
                  <span className="font-extrabold text-xl tracking-tight">AptivonAI</span>
                </div>

                <div>
                  <h3 className="text-2xl font-extrabold tracking-tight mb-2">Your roadmap is ready. Create your free account to unlock it.</h3>
                </div>

                {onboardingData && (
                  <div className="space-y-4 pt-4 border-t border-white/10">
                    <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">Custom Plan Overview</h4>
                    
                    {/* Level & Hardest Subject */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-white/5 p-3 rounded-2xl border border-white/5">
                        <div className="text-[9px] font-bold text-white/40 uppercase">Level</div>
                        <div className="text-sm font-bold">{levelLabels[level] || 'Intermediate'}</div>
                      </div>
                      <div className="bg-white/5 p-3 rounded-2xl border border-white/5">
                        <div className="text-[9px] font-bold text-white/40 uppercase">Hardest Subject</div>
                        <div className="text-sm font-bold">{subjectLabels[primarySubject] || 'Math'}</div>
                      </div>
                    </div>

                    {/* Timeline & Study Time */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-white/5 p-3 rounded-2xl border border-white/5">
                        <div className="text-[9px] font-bold text-white/40 uppercase">Exam Timeline</div>
                        <div className="text-sm font-bold">{timelineLabels[timeline] || 'In 2 months'}</div>
                      </div>
                      <div className="bg-white/5 p-3 rounded-2xl border border-white/5">
                        <div className="text-[9px] font-bold text-white/40 uppercase">Daily Study Time</div>
                        <div className="text-sm font-bold">{timeLabels[time] || '30 min/day'}</div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-8 border-t border-white/10 text-xs font-semibold text-white/40 relative z-10">
                © 2026 AptivonAI. Start learning in 60 seconds.
              </div>
            </div>
          )}

          {/* Right / Input Form Panel */}
          <div className={`${isFromOnboarding ? 'lg:col-span-7' : 'w-full'} p-8 lg:p-12 flex flex-col justify-center`}>
            
            {/* Tab selector */}
            <div className="flex bg-bg-warm p-1.5 rounded-full mb-10 w-max border border-brand-navy/5">
              <button 
                onClick={() => { setMode('signup'); setError(null); }}
                className={`px-6 py-2.5 rounded-full font-bold text-sm transition-all cursor-pointer ${mode === 'signup' ? 'bg-brand-navy text-white shadow-md' : 'text-brand-navy/60 hover:text-brand-navy'}`}
              >
                Sign Up
              </button>
              <button 
                onClick={() => { setMode('login'); setError(null); }}
                className={`px-6 py-2.5 rounded-full font-bold text-sm transition-all cursor-pointer ${mode === 'login' ? 'bg-brand-navy text-white shadow-md' : 'text-brand-navy/60 hover:text-brand-navy'}`}
              >
                Log In
              </button>
            </div>

            <div className="mb-8">
              <h2 className="text-3xl font-black text-brand-navy tracking-tight">
                {mode === 'signup' ? 'Create your account' : 'Welcome back'}
              </h2>
              <p className="text-brand-navy/50 font-medium text-sm mt-1">
                {mode === 'signup' ? 'Enter your details to generate your GED study dashboard.' : 'Enter your credentials to continue your study journey.'}
              </p>
            </div>

            {/* Error & Success Messages */}
            <AnimatePresence mode="wait">
              {error && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="mb-6 p-4 bg-brand-peach border-2 border-brand-orange/20 rounded-2xl flex items-start gap-3"
                >
                  <AlertTriangle className="w-5 h-5 text-brand-orange shrink-0 mt-0.5" />
                  <div className="text-xs font-semibold text-brand-orange leading-snug">{error}</div>
                </motion.div>
              )}

              {successMsg && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mb-6 p-4 bg-green-50 border-2 border-green-500/20 rounded-2xl flex items-start gap-3"
                >
                  <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                  <div className="text-xs font-semibold text-green-700 leading-snug">{successMsg}</div>
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={handleSubmit} className="space-y-5">
              {mode === 'signup' && (
                <>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-brand-navy/60 uppercase tracking-widest pl-1" htmlFor="firstName">FIRST NAME</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-brand-navy/40">
                        <User className="w-5 h-5" />
                      </div>
                      <input 
                        id="firstName"
                        type="text" 
                        required
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder="Your first name"
                        className="w-full pl-12 pr-4 py-4 bg-bg-warm border-2 border-transparent rounded-2xl focus:border-brand-orange focus:bg-white text-brand-navy font-bold text-sm outline-none transition-all placeholder:text-brand-navy/30"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-brand-navy/60 uppercase tracking-widest pl-1" htmlFor="name">Full Name</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-brand-navy/40">
                        <User className="w-5 h-5" />
                      </div>
                      <input 
                        id="name"
                        type="text" 
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Alex Mercer"
                        className="w-full pl-12 pr-4 py-4 bg-bg-warm border-2 border-transparent rounded-2xl focus:border-brand-orange focus:bg-white text-brand-navy font-bold text-sm outline-none transition-all placeholder:text-brand-navy/30"
                      />
                    </div>
                  </div>
                </>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-brand-navy/60 uppercase tracking-widest pl-1" htmlFor="email">Email Address</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-brand-navy/40">
                    <Mail className="w-5 h-5" />
                  </div>
                  <input 
                    id="email"
                    type="email" 
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="alex@example.com"
                    className="w-full pl-12 pr-4 py-4 bg-bg-warm border-2 border-transparent rounded-2xl focus:border-brand-orange focus:bg-white text-brand-navy font-bold text-sm outline-none transition-all placeholder:text-brand-navy/30"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-brand-navy/60 uppercase tracking-widest pl-1" htmlFor="password">Password</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-brand-navy/40">
                    <Lock className="w-5 h-5" />
                  </div>
                  <input 
                    id="password"
                    type="password" 
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-12 pr-4 py-4 bg-bg-warm border-2 border-transparent rounded-2xl focus:border-brand-orange focus:bg-white text-brand-navy font-bold text-sm outline-none transition-all placeholder:text-brand-navy/30"
                  />
                </div>
              </div>

              <button 
                type="submit" 
                disabled={loading}
                className="w-full mt-6 bg-brand-navy text-white py-5 rounded-2xl font-bold text-lg hover:bg-brand-navy/90 shadow-xl shadow-brand-navy/15 transition-all flex justify-center items-center gap-3 transform active:scale-98 disabled:opacity-75 disabled:cursor-not-allowed group cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin text-brand-orange" />
                    Authenticating...
                  </>
                ) : (
                  <>
                    {mode === 'signup' ? 'Start My First Mission' : 'Access My Dashboard'}
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-8 text-center text-xs font-semibold text-brand-navy/40">
              By continuing, you agree to our Terms of Service & Privacy Policy.
            </div>

          </div>

        </div>
      </div>
    </div>
  );
};
