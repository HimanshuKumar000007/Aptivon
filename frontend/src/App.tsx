import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CheckCircle2, 
  Map, 
  Brain, 
  Trophy, 
  Target, 
  Layout, 
  ArrowRight,
  Menu,
  ShieldCheck,
  Star,
  Users,
  Flame,
  Zap,
  Lock,
  ChevronRight,
  Play,
  TrendingDown,
  Calendar, 
  Clock, 
  Compass, 
  Rocket, 
  Calculator, 
  BookOpen, 
  Microscope, 
  Globe, 
  Timer, 
  Hourglass, 
  BatteryLow, 
  AlertTriangle, 
  HelpCircle, 
  BrainCircuit, 
  Loader2, 
  ArrowLeft
} from 'lucide-react';

// --- Components ---

const Navbar = ({ onLoginClick, onStartClick }: { onLoginClick: () => void; onStartClick: () => void }) => (
  <nav className="fixed top-6 left-1/2 -translate-x-1/2 z-50 w-[95%] max-w-5xl">
    <div className="glass rounded-full px-6 py-3 flex items-center justify-between shadow-premium">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 bg-brand-navy rounded-lg flex items-center justify-center">
          <Target className="text-white w-5 h-5" />
        </div>
        <span className="font-bold text-xl tracking-tight text-brand-navy">AptivonAI</span>
      </div>
      
      <div className="hidden md:flex items-center gap-8 text-sm font-medium text-brand-navy/70">
        <a href="#" className="hover:text-brand-orange transition-colors">Features</a>
        <a href="#" className="hover:text-brand-orange transition-colors">Study Journey</a>
        <a href="#" className="hover:text-brand-orange transition-colors">Practice</a>
        <a href="#" className="hover:text-brand-orange transition-colors">Success Stories</a>
      </div>

      <div className="flex items-center gap-3">
        <button onClick={onLoginClick} className="hidden sm:block text-sm font-semibold text-brand-navy/80 hover:text-brand-navy cursor-pointer">Log In</button>
        <button onClick={onStartClick} className="bg-brand-navy text-white text-sm font-bold px-5 py-2 rounded-full hover:bg-brand-navy/90 transition-all shadow-lg shadow-brand-navy/10 transform active:scale-95 cursor-pointer">
          Start Free
        </button>
        <Menu className="md:hidden w-6 h-6 text-brand-navy cursor-pointer" />
      </div>
    </div>
  </nav>
);

const DashboardMockup = () => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: 0.4 }}
    className="relative w-full aspect-[4/3] bg-white rounded-3xl shadow-2xl p-6 overflow-hidden border border-brand-navy/5"
  >
    {/* Header area */}
    <div className="flex items-center justify-between mb-8">
      <div>
        <h3 className="text-sm font-semibold text-brand-navy/40 uppercase tracking-widest mb-1">Current Progress</h3>
        <div className="flex items-center gap-3">
          <div className="flex -space-x-2">
            {[1, 2, 3].map(i => (
              <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-brand-blue-soft overflow-hidden">
                <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i + 10}`} alt="avatar" />
              </div>
            ))}
          </div>
          <span className="text-xs font-medium text-brand-navy/50">+2.4k online</span>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1.5 bg-brand-peach px-3 py-1.5 rounded-full scale-90 sm:scale-100">
          <Flame className="w-4 h-4 text-brand-orange fill-brand-orange" />
          <span className="text-xs font-bold text-brand-orange">12 Day Streak</span>
        </div>
        <div className="flex items-center gap-1.5 bg-green-50 px-3 py-1.5 rounded-full scale-90 sm:scale-100">
          <Zap className="w-4 h-4 text-green-600 fill-green-600" />
          <span className="text-xs font-bold text-green-600">840 XP</span>
        </div>
      </div>
    </div>

    {/* Main Mission Card */}
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="space-y-6">
        <div className="bg-brand-navy rounded-2xl p-5 text-white shadow-xl shadow-brand-navy/20">
          <div className="flex justify-between items-start mb-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest opacity-60">Daily Mission</span>
              <h4 className="text-lg font-bold leading-tight mt-1">Conquer Algebra Basics</h4>
            </div>
            <div className="bg-white/20 p-2 rounded-lg">
              <Brain className="w-5 h-5 text-white" />
            </div>
          </div>
          <div className="space-y-3">
            {[
              { t: 'Intro to Variables', xp: 20, c: true },
              { t: 'Solving Multi-step Equations', xp: 50, c: false },
              { t: 'GED Practice Quiz', xp: 100, c: false },
            ].map((m, i) => (
              <div key={i} className="flex items-center justify-between p-2 rounded-xl bg-white/5 border border-white/10">
                <div className="flex items-center gap-3">
                  <div className={`w-5 h-5 rounded-md flex items-center justify-center ${m.c ? 'bg-green-500' : 'border border-white/30'}`}>
                    {m.c && <CheckCircle2 className="w-3 h-3 text-white" />}
                  </div>
                  <span className={`text-sm ${m.c ? 'opacity-50' : 'opacity-100'}`}>{m.t}</span>
                </div>
                <span className="text-[10px] font-bold text-brand-orange/80">+{m.xp} XP</span>
              </div>
            ))}
          </div>
        </div>

        {/* Weekly Momentum */}
        <div className="bg-brand-blue-soft/30 rounded-2xl p-5 border border-brand-navy/5">
          <div className="flex justify-between items-end">
             <div>
               <span className="text-[10px] font-bold text-brand-navy/50 uppercase tracking-widest">Readiness Score</span>
               <div className="text-3xl font-bold text-brand-navy mt-1">82%</div>
             </div>
             <div className="h-10 w-24 flex items-end gap-1">
                {[30, 45, 60, 50, 75, 82].map((h, i) => (
                  <motion.div 
                    key={i}
                    initial={{ height: 0 }}
                    animate={{ height: `${h}%` }}
                    transition={{ delay: 0.8 + i*0.1 }}
                    className="w-full bg-brand-navy/20 rounded-t-sm"
                  />
                ))}
             </div>
          </div>
        </div>
      </div>

      <div className="hidden md:block space-y-4">
        {/* Roadmap Preview */}
        <div className="p-4 border border-brand-navy/5 rounded-2xl bg-white h-full relative overflow-hidden">
          <div className="flex items-center justify-between mb-4">
            <h5 className="text-xs font-bold text-brand-navy">Weekly Journey</h5>
            <div className="w-2 h-2 rounded-full bg-brand-orange animate-pulse" />
          </div>
          
          <div className="relative h-full">
            <svg className="absolute top-0 left-5 w-px h-full text-brand-navy/10" strokeDasharray="4 4"><line x1="0" y1="0" x2="0" y2="100%" stroke="currentColor" /></svg>
            
            <div className="space-y-6 relative z-10">
              {[
                { s: 'Completed', t: 'Mathematical Reasoning', icon: CheckCircle2, active: false },
                { s: 'In Progress', t: 'Social Studies Foundations', icon: Map, active: true },
                { s: 'Locked', t: 'Science Explorer', icon: Lock, active: false },
              ].map((step, i) => (
                <div key={i} className={`flex items-center gap-4 transition-all ${step.active ? 'scale-105' : 'opacity-60 grayscale'}`}>
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-lg ${step.active ? 'bg-brand-orange text-white' : 'bg-brand-blue-soft text-brand-navy'}`}>
                    <step.icon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-[8px] uppercase font-black tracking-tighter opacity-60 leading-none">{step.s}</div>
                    <div className="text-xs font-bold leading-tight mt-1">{step.t}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  </motion.div>
);

const TruthTicker = () => {
  const truths = [
    "Most Students Don't Fail because of intelligence",
    "Traditional textbooks are intentionally overwhelming",
    "Generic study plans cause 45% of dropouts",
    "Anxiety is a lack of structure, not ability",
    "Bite-sized consistency beats 4-hour cramming",
    "Confidence determines 60% of test performance",
    "You only need a path, not more time"
  ];

  return (
    <div className="bg-brand-navy py-4 overflow-hidden whitespace-nowrap border-y border-white/10 flex relative z-20">
      <motion.div 
        animate={{ x: ["0%", "-50%"] }} 
        transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
        className="flex gap-20 items-center px-10 min-w-max"
      >
        {[...truths, ...truths].map((t, i) => (
          <div key={i} className="flex items-center gap-6">
             <span className="flex items-center gap-2 text-brand-orange">
                <TrendingDown className="w-3 h-3" />
                <span className="text-[9px] font-black uppercase tracking-[0.3em]">Critical Insight</span>
             </span>
             <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/60">{t}</span>
          </div>
        ))}
      </motion.div>
    </div>
  );
};


import { OnboardingFlow } from './components/OnboardingFlow';
import { Dashboard } from './components/Dashboard';
import { AuthPage } from './components/AuthPage';

export default function App() {
  const [appState, setAppState] = useState<'landing' | 'onboarding' | 'auth' | 'dashboard'>('landing');
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('signup');
  const [isFromOnboarding, setIsFromOnboarding] = useState<boolean>(false);
  const [onboardingData, setOnboardingData] = useState<any>(null);
  const [user, setUser] = useState<any>(null);
  const [token, setToken] = useState<string | null>(null);

  if (appState === 'onboarding') {
    return (
      <OnboardingFlow 
        onComplete={(data) => {
           setOnboardingData(data);
           setIsFromOnboarding(true);
           setAuthMode('signup');
           setAppState('auth');
           window.scrollTo(0, 0);
        }} 
        onExit={() => setAppState('landing')} 
      />
    );
  }

  if (appState === 'auth') {
    return (
      <AuthPage 
        onboardingData={onboardingData}
        initialMode={authMode}
        isFromOnboarding={isFromOnboarding}
        onSuccess={(userData, userToken) => {
          setUser(userData);
          setToken(userToken);
          setAppState('dashboard');
          window.scrollTo(0, 0);
        }}
        onBack={() => {
          setAppState('landing');
        }}
      />
    );
  }

  if (appState === 'dashboard') {
    return (
      <Dashboard 
        onboardingData={onboardingData} 
        token={token}
        user={user}
        onLogout={() => {
          setUser(null);
          setToken(null);
          setOnboardingData(null);
          setAppState('landing');
        }} 
      />
    );
  }

  return (
    <div className="min-h-screen bg-bg-warm">
      <Navbar onLoginClick={() => { setAuthMode('login'); setIsFromOnboarding(false); setOnboardingData(null); setAppState('auth'); }} onStartClick={() => setAppState('onboarding')} />
      
      {/* SECTION 2: HERO */}
      <section className="relative pt-32 pb-20 px-6 overflow-hidden">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-12 lg:gap-20">
          <div className="w-full lg:w-1/2 space-y-8 relative z-20">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-navy/5 border border-brand-navy/10"
            >
              <div className="w-2 h-2 rounded-full bg-brand-orange animate-pulse" />
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-brand-navy/60">Exam in 8 weeks? We'll build your exact plan.</span>
            </motion.div>

            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-5xl md:text-7xl font-extrabold tracking-tighter text-brand-navy leading-[1.05]"
            >
              Complete one mission a day. <br />Watch your <span className="text-brand-orange italic">GED score rise</span>.
            </motion.h1>

            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-lg md:text-xl text-brand-navy/70 max-w-xl leading-relaxed font-medium"
            >
              Stop studying randomly. Finally, a system that adapts to your life. Answer a few questions, and we'll generate your personalized roadmap of short, daily missions.
            </motion.p>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center gap-4 pt-4"
            >
              <button onClick={() => setAppState('onboarding')} className="w-full sm:w-auto bg-brand-navy text-white px-10 py-5 rounded-full font-bold text-xl hover:bg-brand-navy/90 transition-all shadow-xl shadow-brand-navy/20 transform active:scale-95 group flex items-center justify-center gap-2">
                Begin My Roadmap
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="flex flex-wrap items-center gap-x-8 gap-y-4 pt-10 border-t border-brand-navy/5"
            >
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-brand-navy/40" />
                <span className="text-xs font-bold text-brand-navy/60">10,000+ Learners</span>
              </div>
              <div className="flex items-center gap-1 text-brand-orange">
                {[1, 2, 3, 4, 5].map(i => <Star key={i} className="w-3 h-3 fill-current" />)}
                <span className="text-xs font-bold text-brand-navy/60 ml-1 underline">4.9/5 Rating</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-green-600" />
                <span className="text-xs font-bold text-brand-navy/60 text-green-600">Official GED Style Mock Exams</span>
              </div>
            </motion.div>
          </div>

          <div className="w-full lg:w-1/2 relative mt-12 lg:-mt-10 lg:pl-10">
            <div className="absolute top-0 right-0 lg:-right-32 w-[300px] lg:w-[600px] h-[300px] lg:h-[600px] bg-brand-orange/15 blur-[100px] lg:blur-[140px] rounded-full pointer-events-none" />
            
            <div className="relative w-full z-10 drop-shadow-2xl transform lg:scale-125 origin-center lg:origin-top-left lg:translate-x-8">
              <DashboardMockup />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: EMOTIONAL PROBLEM - CONTINUOUS TICKER & CONDENSED UI */}
      <TruthTicker />
      <section className="py-24 px-6 relative bg-white border-b border-brand-navy/5 overflow-hidden">
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-12 mb-20">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              className="lg:max-w-xl"
            >
              <div className="inline-flex items-center gap-3 px-3 py-1.5 rounded-lg bg-brand-navy text-white text-[9px] font-black uppercase tracking-widest mb-6 shadow-xl shadow-brand-navy/20">
                <ShieldCheck className="w-4 h-4 text-brand-orange" />
                The Honest Reality
              </div>
              <h2 className="text-3xl md:text-5xl font-extrabold tracking-tighter text-brand-navy leading-tight">
                Most students don’t fail because they aren't <span className="text-brand-orange italic underline decoration-brand-peach decoration-wavy">smart enough</span>.
              </h2>
            </motion.div>
            
            <motion.div 
               initial={{ opacity: 0, scale: 0.95 }}
               whileInView={{ opacity: 1, scale: 1 }}
               className="lg:max-w-md p-6 bg-brand-blue-soft/30 rounded-3xl border border-brand-navy/5"
            >
              <p className="text-lg text-brand-navy/60 font-medium leading-relaxed">
                They fail because traditional prep is a maze of noise. You don't need more data—you need <span className="text-brand-navy underline decoration-brand-orange decoration-2">Breakthrough Clarity</span>.
              </p>
            </motion.div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-6 lg:grid-cols-12 gap-6">
            {[
              { 
                t: "The 'Starting' Block", 
                q: "I don't even know where to begin today.",
                d: "Opening a 600-page book is paralyzing. Without a clear daily starting line, it's easier to just... not start.",
                icon: "01",
                span: "col-span-full md:col-span-6 lg:col-span-4",
                accent: "bg-[#FDF1EE]"
              },
              { 
                t: "The 'Wheel' Spin", 
                q: "I'm studying, but am I actually improving?",
                d: "Reading at random feels like work, but it doesn't move the score. You need targeted growth, not just time spent.",
                icon: "02",
                span: "col-span-full md:col-span-3 lg:col-span-4",
                accent: "bg-[#F0F4FF]"
              },
              { 
                t: "The Confidence Gap", 
                q: "I failed before, what if I fail again?",
                d: "Past setbacks create a mental ceiling. Without visible progress, the fear of test day becomes too loud to ignore.",
                icon: "03",
                span: "col-span-full md:col-span-3 lg:col-span-4",
                accent: "bg-[#F8F9FA]"
              },
              { 
                t: "The Time Crunch", 
                q: "I only have 15 minutes between shifts.",
                d: "Traditional courses demand hours you don't have. If it's not bite-sized, it's not sustainable for your real life.",
                icon: "04",
                span: "col-span-full md:col-span-3 lg:col-span-5",
                accent: "bg-white"
              },
              { 
                t: "The Analytics Maze", 
                q: "I don't understand my mistakes.",
                d: "Knowing you got it wrong isn't enough. You need to know WHY, and fix it before it happens again.",
                icon: "05",
                span: "col-span-full md:col-span-3 lg:col-span-4",
                accent: "bg-[#F5F7FF]"
              },
              { 
                t: "The Consistency Trap", 
                q: "I stay motivated for two days, then quit.",
                d: "Willpower is finite. You need a system that makes showing up feel like a win, every single day.",
                icon: "06",
                span: "col-span-full md:col-span-6 lg:col-span-3",
                accent: "bg-[#FFF9F0]"
              },
            ].map((p, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                viewport={{ once: true }}
                className={`relative group p-10 rounded-[48px] ${p.span} ${p.accent} border border-brand-navy/5 hover:border-brand-orange/20 hover:shadow-premium transition-all duration-700 overflow-hidden flex flex-col justify-between min-h-[320px] md:min-h-[auto]`}
              >
                {/* Large Background Identifier */}
                <div className="absolute top-8 right-8 text-7xl font-black text-brand-navy/[0.03] group-hover:text-brand-orange/10 group-hover:scale-110 transition-all duration-700 select-none">
                  {p.icon}
                </div>

                <div className="relative z-10">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-1.5 h-6 bg-brand-orange rounded-full group-hover:scale-y-125 transition-transform" />
                    <span className="text-[10px] font-black text-brand-navy/40 uppercase tracking-[0.2em]">{p.t}</span>
                  </div>
                  <h3 className="text-2xl md:text-3xl font-extrabold text-brand-navy mb-4 leading-tight">
                    <span className="text-brand-orange">“</span>{p.q}<span className="text-brand-orange">”</span>
                  </h3>
                </div>

                <p className="relative z-10 text-brand-navy/50 leading-relaxed text-sm lg:text-base font-medium max-w-xs group-hover:text-brand-navy/70 transition-colors">
                  {p.d}
                </p>

                {/* Subtle Interactive Element */}
                <div className="absolute -bottom-4 -left-4 w-24 h-24 bg-brand-orange/0 group-hover:bg-brand-orange/5 rounded-full blur-3xl transition-all duration-700" />
              </motion.div>
            ))}
          </div>

          <motion.div 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-28 py-16 border-t border-brand-navy/5 text-center"
          >
            <div className="flex flex-col items-center gap-8">
              <div className="flex items-center gap-4 bg-bg-warm px-2 py-2 rounded-full border border-brand-navy/5">
                <div className="px-6 py-2.5 rounded-full text-brand-navy/40 font-bold text-xs uppercase tracking-widest bg-white/50">Chaos Phase</div>
                <div className="w-10 h-10 rounded-full bg-brand-navy flex items-center justify-center text-white shadow-xl shadow-brand-navy/30">
                  <ArrowRight className="w-5 h-5" />
                </div>
                <div className="px-6 py-2.5 rounded-full text-brand-orange font-bold text-xs uppercase tracking-widest bg-brand-peach/50">System Clarity</div>
              </div>
              <div className="space-y-4">
                <p className="text-brand-navy/40 font-black uppercase tracking-[0.4em] text-[10px]">Prepare for Breakthrough</p>
                <div className="flex justify-center gap-1">
                  {[1, 2, 3].map(i => (
                    <motion.div 
                      key={i}
                      animate={{ y: [0, 10, 0] }}
                      transition={{ repeat: Infinity, duration: 1.5, delay: i * 0.2 }}
                      className="w-1 h-3 bg-brand-navy/10 rounded-full"
                    />
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* SECTION 4: HOW IT WORKS - VISUAL FLOW */}
      <section className="py-24 px-6 bg-white border-y border-brand-navy/5">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20 space-y-4">
             <span className="text-[10px] font-black uppercase tracking-[0.2em] text-brand-orange">The Experience</span>
             <h2 className="text-4xl md:text-6xl font-extrabold tracking-tighter text-brand-navy leading-tight">
               How It Works.
             </h2>
             <p className="text-lg text-brand-navy/40 font-medium">Your path to passing, simplified into three distinct phases.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
             {/* Connectors */}
             <div className="hidden lg:block absolute top-[60px] left-[20%] right-[20%] h-px border-t-2 border-brand-navy/5 border-dashed" />
             
             {[
               { 
                 t: 'Step 1: The Assessment', 
                 d: 'Answer 5 quick questions about your schedule, level, and prior GED experience.',
                 i: Brain,
                 tag: '2 Minutes'
               },
               { 
                 t: 'Step 2: AI Roadmap Build', 
                 d: 'Our system analyzes over 4,000 official GED outcomes to build your daily study missions.',
                 i: Zap,
                 tag: 'Instant'
               },
               { 
                 t: 'Step 3: Hit Your Target', 
                 d: 'Follow your path, level up your readiness score, and walk into test day with 100% confidence.',
                 i: Target,
                 tag: 'Success'
               },
             ].map((s, i) => (
               <div key={i} className="flex flex-col items-center text-center space-y-6 group">
                 <div className="w-24 h-24 rounded-[32px] bg-bg-warm border border-brand-navy/5 flex items-center justify-center relative group-hover:bg-brand-navy group-hover:text-white transition-all duration-500 shadow-premium">
                    <s.i className="w-10 h-10" />
                    <div className="absolute -top-3 -right-3 bg-brand-orange text-white text-[10px] font-black px-3 py-1 rounded-full shadow-lg">{s.tag}</div>
                 </div>
                 <div className="space-y-2">
                    <h4 className="text-xl font-bold text-brand-navy">{s.t}</h4>
                    <p className="text-brand-navy/50 text-sm leading-relaxed max-w-xs mx-auto">{s.d}</p>
                 </div>
               </div>
             ))}
          </div>
        </div>
      </section>

      {/* SECTION 5: SYSTEM FEATURES */}
      <section className="py-24 px-6 max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row gap-20 items-center">
          <div className="lg:w-1/3 space-y-6">
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-brand-orange">The Technology</span>
            <h2 className="text-4xl font-extrabold tracking-tight text-brand-navy leading-tight">
              A Simpler Way To <br />Prepare For The GED
            </h2>
            <p className="text-lg text-brand-navy/60 leading-relaxed">
              We took the psychology of high-performance habits and applied it to GED learning. No jargon, just clear daily targets.
            </p>
            <div className="pt-4">
              <button className="bg-brand-navy text-white px-6 py-3 rounded-full font-bold text-sm hover:opacity-90 transition-all flex items-center gap-2">
                Learn More About The AI <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:w-2/3 grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { t: 'Personalized Missions', i: Brain, d: 'AI picks exactly what you need to master today.' },
              { t: 'Daily Study Roadmap', i: Map, d: 'A visual path that turns complex goals into easy steps.' },
              { t: 'Mock GED Exams', i: Layout, d: 'Interactive simulations that feel like the real test room.' },
              { t: 'Weak Topic Practice', i: Target, d: 'Intensive drills that turn your losses into wins.' },
              { t: 'Daily Streak System', i: Flame, d: 'Build momentum that makes it impossible to quit.' },
              { t: 'Readiness Tracking', i: Zap, d: 'Know exactly when you are ready to pass the actual exam.' },
              { t: 'Mistake Review', i: ShieldCheck, d: 'Automatically learns from your errors for better retention.' },
              { t: 'Mastery Badges', i: Trophy, d: 'Unlock visual rewards for every subject you dominate.' },
            ].map((f, i) => (
              <motion.div 
                whileHover={{ scale: 1.02 }}
                key={i} 
                className="p-8 bg-white rounded-3xl border border-brand-navy/5 shadow-sm hover:shadow-premium transition-all"
              >
                <div className="w-12 h-12 rounded-xl bg-brand-blue-soft flex items-center justify-center mb-6">
                  <f.i className="w-6 h-6 text-brand-navy" />
                </div>
                <h3 className="text-xl font-bold text-brand-navy mb-2">{f.t}</h3>
                <p className="text-brand-navy/50 leading-relaxed text-sm">{f.d}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 6: ROADMAP EXPERIENCE */}
      <section className="py-24 px-6 bg-brand-navy text-white overflow-hidden relative">
        <div className="absolute inset-0 opacity-10">
          <svg className="w-full h-full"><pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="0.5"/></pattern><rect width="100%" height="100%" fill="url(#grid)" /></svg>
        </div>
        
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
            <div className="space-y-8 relative z-10">
              <h2 className="text-4xl md:text-6xl font-extrabold tracking-tighter leading-tight">
                A Roadmap That Feels Like <span className="text-brand-orange italic">Leveling Up</span>.
              </h2>
              <p className="text-xl text-white/60 leading-relaxed max-w-xl">
                Ditch the boring textbooks. Our visual journey turns GED prep into an addictive progression system where every checkpoint maps directly to an official GED skill.
              </p>
              <div className="flex flex-wrap gap-4 pt-4">
                <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full border border-white/10">
                  <CheckCircle2 className="w-4 h-4 text-green-400" />
                  <span className="text-sm font-bold">128 Skill Points</span>
                </div>
                <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full border border-white/10">
                  <Trophy className="w-4 h-4 text-brand-orange" />
                  <span className="text-sm font-bold">96 Badges to Unlock</span>
                </div>
              </div>
            </div>

          <div className="relative">
            {/* DUOLINGO STYLE ROADMAP UI */}
            <div className="max-w-[400px] mx-auto space-y-12 relative flex flex-col items-center">
              <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-4 bg-white/5 rounded-full" />
              
              {[
                { t: 'GED Math Basics', icon: Brain, c: true, side: 'left' },
                { t: 'Reading Sprint', icon: Zap, c: true, side: 'right' },
                { t: 'Science Logic', icon: Target, c: false, side: 'left', active: true },
                { t: 'Mock Exam I', icon: Trophy, c: false, side: 'right', locked: true },
              ].map((step, i) => (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  key={i} 
                  className={`relative z-10 group`}
                >
                  <div className={`
                    w-20 h-20 rounded-full flex items-center justify-center cursor-pointer transition-all duration-500
                    ${step.c ? 'bg-green-500 shadow-lg shadow-green-500/20' : step.active ? 'bg-brand-orange shadow-xl shadow-brand-orange/40 scale-110' : 'bg-white/10 grayscale'}
                  `}>
                    <step.icon className={`w-8 h-8 ${step.active ? 'text-white' : 'text-white/80'}`} />
                    
                    {step.active && (
                      <div className="absolute -top-12 bg-white text-brand-navy px-3 py-1.5 rounded-xl text-[10px] font-black uppercase whitespace-nowrap shadow-xl">
                        Current Mission
                        <div className="absolute top-full left-1/2 -translate-x-1/2 border-8 border-transparent border-t-white" />
                      </div>
                    )}
                  </div>
                  <div className={`absolute top-1/2 -translate-y-1/2 w-32 ${step.side === 'left' ? '-left-36 text-right' : '-right-36 text-left'}`}>
                    <h5 className={`text-sm font-bold ${step.locked ? 'text-white/20' : 'text-white'}`}>{step.t}</h5>
                    <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest leading-none mt-1">{step.c ? 'Mastered' : step.active ? 'Next Up' : 'Locked'}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7: MOCK EXAMS */}
      <section className="py-24 px-6 max-w-7xl mx-auto text-center">
        <h2 className="text-4xl font-extrabold tracking-tight text-brand-navy leading-tight mb-4">
          Practice Like The Real GED
        </h2>
        <p className="text-lg text-brand-navy/50 mb-16">No surprises on test day. Our simulations are built to match official standards.</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { t: 'Reasoning Thru Language', time: '150 min', xp: 500, q: 45, pro: true },
            { t: 'Mathematical Reasoning', time: '115 min', xp: 600, q: 38, pro: false },
            { t: 'Social Studies Prep', time: '70 min', xp: 300, q: 32, pro: false },
            { t: 'Science Foundations', time: '90 min', xp: 400, q: 35, pro: true },
          ].map((exam, i) => (
             <motion.div 
               whileHover={{ y: -8 }}
               key={i} 
               className="p-8 rounded-3xl bg-white border border-brand-navy/5 shadow-sm text-left hover:shadow-premium transition-all"
             >
                <div className="flex justify-between items-start mb-6">
                  <div className="w-10 h-10 rounded-lg bg-brand-blue-soft flex items-center justify-center">
                    <Layout className="w-5 h-5 text-brand-navy" />
                  </div>
                  {exam.pro ? (
                    <span className="bg-brand-peach text-brand-orange text-[10px] font-bold px-2 py-1 rounded-md">PRO EXAM</span>
                  ) : (
                    <span className="bg-green-100 text-green-700 text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-widest">Free Mock Exam</span>
                  )}
                </div>
                <h4 className="text-xl font-bold text-brand-navy leading-tight mb-2 tracking-tight">{exam.t}</h4>
                <div className="flex items-center gap-4 text-xs font-medium text-brand-navy/40 mb-6">
                  <span>{exam.time}</span>
                  <div className="w-1 h-1 rounded-full bg-brand-navy/20" />
                  <span>{exam.q} Questions</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-brand-orange">+{exam.xp} XP</span>
                  <button className="flex items-center gap-1.5 text-xs font-bold text-brand-navy group">
                    Start <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                  </button>
                </div>
             </motion.div>
          ))}
        </div>
      </section>

      {/* SECTION 8: TRACK YOUR PROGRESS */}
      <section className="py-24 px-6 relative bg-bg-warm overflow-hidden">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-16">
          <div className="lg:w-1/2 space-y-8 relative z-10">
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-brand-orange">Emotional Rewards</span>
            <h2 className="text-4xl md:text-5xl font-extrabold tracking-tighter text-brand-navy leading-tight">
              See Yourself Improving <span className="text-brand-orange italic">Every Week</span>.
            </h2>
            <p className="text-lg text-brand-navy/60 leading-relaxed max-w-xl">
              Success isn't just about the final exam. It's about the small wins. We track your readiness, streaks, and mastery so you always feel the momentum.
            </p>
            
            <div className="grid grid-cols-2 gap-4">
              {[
                { l: 'Consistency', v: '94%', c: 'text-green-600' },
                { l: 'Lessons Mastery', v: '12', c: 'text-brand-navy' },
                { l: 'Study Streak', v: '12 Days', c: 'text-brand-orange' },
                { l: 'XP Collected', v: '4,280', c: 'text-blue-600' },
              ].map((stat, i) => (
                <div key={i} className="p-6 rounded-2xl bg-white border border-brand-navy/5 shadow-sm">
                  <div className={`text-2xl font-black ${stat.c}`}>{stat.v}</div>
                  <div className="text-[10px] font-bold text-brand-navy/40 uppercase tracking-widest mt-1">{stat.l}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:w-1/2 w-full grid grid-cols-2 gap-4">
            <motion.div 
               whileHover={{ scale: 1.05 }}
               className="col-span-2 p-8 bg-white rounded-3xl shadow-premium border border-brand-navy/5"
            >
              <div className="flex justify-between items-center mb-6">
                <h4 className="font-bold text-brand-navy">Readiness Growth</h4>
                <span className="text-xs font-bold text-green-600">+12% this week</span>
              </div>
              <div className="h-40 flex items-end justify-between gap-2">
                {[20, 35, 30, 45, 60, 55, 82].map((h, i) => (
                  <div key={i} className="w-full relative group">
                    <motion.div 
                      initial={{ height: 0 }}
                      whileInView={{ height: `${h}%` }}
                      className="w-full bg-brand-navy/10 rounded-t-lg group-hover:bg-brand-orange/20 transition-colors"
                    />
                    {i === 6 && <div className="absolute -top-8 left-1/2 -translate-x-1/2 text-[10px] font-bold text-brand-navy whitespace-nowrap bg-white px-2 py-1 rounded-md shadow-lg border border-brand-navy/5">Now: 82%</div>}
                  </div>
                ))}
              </div>
              <div className="flex justify-between mt-4 text-[8px] font-bold text-brand-navy/30 uppercase tracking-widest">
                <span>Week 1</span>
                <span>Week 2</span>
                <span>Week 3</span>
                <span>Week 4</span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* SECTION 9: SUCCESS STORIES (Existing) */}
      <section className="py-24 px-6 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-end gap-10 mb-16">
            <div className="max-w-xl">
              <h2 className="text-4xl font-extrabold tracking-tight text-brand-navy leading-tight mb-6">
                Real Students. <br />Real Progress.
              </h2>
              <p className="text-lg text-brand-navy/60">
                AptivonAI has helped thousands of adults reclaim their education. These stories are the reason we build.
              </p>
            </div>
            <div className="flex items-center gap-4 bg-bg-warm p-4 rounded-2xl border border-brand-navy/5">
              <div className="flex -space-x-3">
                 {[10, 11, 12, 13].map(i => (
                   <img key={i} className="w-10 h-10 rounded-full border-2 border-white" src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i}`} />
                 ))}
              </div>
              <div className="text-sm">
                <div className="font-bold text-brand-navy">Join 10.4k Members</div>
                <div className="text-brand-navy/50 text-[10px] font-bold uppercase tracking-widest">Active Community</div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { n: 'Sarah J.', s: '+42pts Increase', t: "I finally stayed consistent. The roadmap removed all the 'where do I start' anxiety.", a: '15' },
              { n: 'Marcus T.', s: 'Passed in 3 Weeks', t: "The daily missions kept me motivated even after a long shift at work.", a: '22' },
              { n: 'Elena R.', s: '92% Readiness', t: "I failed twice before. AptivonAI focused on my weak spots and now I'm finally ready.", a: '33' },
            ].map((test, i) => (
              <motion.div 
                key={i} 
                className="p-8 rounded-3xl bg-bg-warm relative border border-brand-navy/5"
              >
                 <div className="flex items-center gap-4 mb-6">
                   <img className="w-12 h-12 rounded-xl" src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${test.a}`} />
                   <div>
                     <h4 className="font-bold text-brand-navy">{test.n}</h4>
                     <div className="text-xs font-bold text-green-600">{test.s}</div>
                   </div>
                 </div>
                 <p className="text-brand-navy/70 leading-relaxed italic">"{test.t}"</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 10: MOBILE EXPERIENCE */}
      <section className="py-24 px-6 bg-brand-navy overflow-hidden">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-20">
          <div className="lg:w-1/2 space-y-10 order-2 lg:order-1">
            <div className="space-y-4">
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-brand-orange">Study Anywhere</span>
              <h2 className="text-4xl md:text-6xl font-extrabold tracking-tighter text-white leading-tight">
                A Premium Experience <br /><span className="text-brand-orange italic">In Your Pocket</span>.
              </h2>
              <p className="text-xl text-white/60 leading-relaxed max-w-xl">
                Bite-sized missions, addictive streaks, and lightning-fast mock exams. Designed for the busy adult learner who needs to level up between shifts.
              </p>
            </div>
            
            <div className="space-y-6">
              {[
                { t: 'Smart Roadmaps', d: 'Interactive path that lives where you do.' },
                { t: 'Quick Quizzes', d: '3-minute drills for whenever you have a moment.' },
                { t: 'Instant Feedback', d: 'Correct mistakes immediately with AI explanations.' },
              ].map((f, i) => (
                <div key={i} className="flex gap-4 items-start">
                  <div className="w-6 h-6 rounded-full bg-brand-orange/20 flex items-center justify-center shrink-0 mt-1">
                    <CheckCircle2 className="w-4 h-4 text-brand-orange" />
                  </div>
                  <div>
                    <h4 className="text-lg font-bold text-white leading-tight">{f.t}</h4>
                    <p className="text-white/40 text-sm mt-1">{f.d}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-4 pt-4">
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center">
                  <Play className="w-5 h-5 text-white fill-current" />
                </div>
                <div>
                   <div className="text-[8px] font-bold text-white/30 uppercase tracking-widest">Available on</div>
                   <div className="text-sm font-bold text-white">iOS & Android</div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:w-1/2 flex justify-center gap-4 order-1 lg:order-2">
            {/* PHONE 1: ROADMAP */}
            <motion.div 
               initial={{ y: 50, opacity: 0 }}
               whileInView={{ y: 0, opacity: 1 }}
               className="hidden md:block w-72 aspect-[9/19.5] bg-brand-navy rounded-[40px] border-[8px] border-white/5 relative overflow-hidden shadow-2xl"
            >
               <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/3 h-6 bg-brand-navy rounded-b-2xl z-20" />
               <div className="absolute inset-x-0 h-12 bg-white/5 backdrop-blur-md top-0 z-10 flex items-end justify-center pb-2 px-6">
                 <div className="flex justify-between w-full items-center">
                    <Zap className="w-4 h-4 text-brand-orange fill-brand-orange" />
                    <div className="flex items-center gap-1">
                       <Flame className="w-3 h-3 text-orange-500 fill-orange-500" />
                       <span className="text-[10px] font-bold text-white">12</span>
                    </div>
                 </div>
               </div>
               
               {/* Roadmap Content */}
               <div className="pt-20 px-6 space-y-12 flex flex-col items-center">
                 {[Brain, Zap, Target, Trophy].map((Icon, i) => (
                    <motion.div 
                      key={i}
                      initial={{ scale: 0.8 }}
                      whileHover={{ scale: 1.1 }}
                      className={`w-16 h-16 rounded-full flex items-center justify-center relative cursor-pointer
                        ${i < 2 ? 'bg-green-500 shadow-lg shadow-green-500/20' : i === 2 ? 'bg-brand-orange shadow-xl shadow-brand-orange/40 ring-4 ring-white/10' : 'bg-white/10 opacity-50'}
                      `}
                    >
                      <Icon className="w-7 h-7 text-white" />
                      {i === 2 && (
                         <div className="absolute -bottom-6 bg-white text-brand-navy px-2 py-0.5 rounded-full text-[8px] font-black uppercase shadow-lg">Current</div>
                      )}
                    </motion.div>
                 ))}
                 <div className="h-20" />
               </div>
               
               {/* Nav Bar Mobile */}
               <div className="absolute bottom-0 inset-x-0 h-20 bg-white/5 backdrop-blur-xl border-t border-white/5 flex items-center justify-around px-4">
                  <Map className="w-6 h-6 text-brand-orange" />
                  <Target className="w-6 h-6 text-white/30" />
                  <Zap className="w-6 h-6 text-white/30" />
                  <Users className="w-6 h-6 text-white/30" />
               </div>
            </motion.div>

            {/* PHONE 2: MISSION / QUIZ */}
            <motion.div 
               initial={{ y: 100, opacity: 0 }}
               whileInView={{ y: 50, opacity: 1 }}
               className="w-72 aspect-[9/19.5] bg-bg-warm rounded-[40px] border-[8px] border-white/5 relative overflow-hidden shadow-2xl"
            >
               <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/3 h-6 bg-brand-navy rounded-b-2xl z-20" />
               
               {/* Mission Content */}
               <div className="p-6 pt-12 space-y-6">
                 <div className="flex items-center justify-between">
                    <button className="w-8 h-8 rounded-full bg-brand-navy/5 flex items-center justify-center"><ChevronRight className="w-4 h-4 rotate-180" /></button>
                    <div className="h-2 flex-1 mx-4 bg-brand-navy/10 rounded-full overflow-hidden">
                       <motion.div 
                         initial={{ width: 0 }}
                         whileInView={{ width: '65%' }}
                         className="h-full bg-brand-orange"
                       />
                    </div>
                    <Flame className="w-5 h-5 text-brand-orange fill-brand-orange" />
                 </div>

                 <div className="space-y-4">
                    <h5 className="text-xl font-bold text-brand-navy tracking-tight mt-4">Which of these represents a linear equation?</h5>
                    
                    <div className="space-y-3 pt-4">
                       {[
                         { t: 'y = 2x + 4', correct: true },
                         { t: 'y = x² - 2', correct: false },
                         { t: 'x² + y² = 9', correct: false },
                       ].map((opt, i) => (
                         <motion.div 
                           key={i}
                           whileHover={{ scale: 1.02 }}
                           className={`p-4 rounded-2xl border-2 font-bold text-sm transition-all cursor-pointer
                             ${i === 0 ? 'bg-white border-brand-orange text-brand-orange' : 'bg-white border-brand-navy/5 text-brand-navy/60 hover:border-brand-navy/10'}
                           `}
                         >
                           {opt.t}
                         </motion.div>
                       ))}
                    </div>
                 </div>
                 
                 <div className="pt-10">
                    <button className="w-full bg-brand-navy text-white py-4 rounded-2xl font-bold text-sm shadow-xl shadow-brand-navy/20">
                      Check Answer
                    </button>
                 </div>
               </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* SECTION 11: PRICING */}
      <section className="py-24 px-6 bg-bg-warm">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16 space-y-4">
             <span className="text-[10px] font-black uppercase tracking-[0.2em] text-brand-orange">Pricing</span>
             <h2 className="text-4xl font-extrabold tracking-tight text-brand-navy leading-tight">
               Build Your Plan. Choose Your Tier.
             </h2>
             <p className="text-lg text-brand-navy/40 font-medium">Simple, transparent pricing for every learner.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* FREE TIER */}
            <div className="p-10 rounded-[40px] bg-white border border-brand-navy/5 shadow-premium flex flex-col justify-between">
              <div className="space-y-6">
                <div>
                  <h3 className="text-2xl font-black text-brand-navy">Free Explorer</h3>
                  <div className="flex items-baseline gap-1 mt-2">
                    <span className="text-4xl font-black text-brand-navy">$0</span>
                    <span className="text-brand-navy/40 text-sm font-bold">/ forever</span>
                  </div>
                </div>
                <ul className="space-y-4">
                  {[
                    '5-Question Assessment',
                    'Basic Study Roadmap',
                    '1 Practice Area Mastery',
                    '2 Free Mock Exams Included',
                    'Daily Success Ticker access',
                  ].map((f, i) => (
                    <li key={i} className="flex gap-3 items-center text-sm font-medium text-brand-navy/70">
                      <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
              <button className="w-full mt-12 py-4 rounded-full border-2 border-brand-navy/10 text-brand-navy font-bold hover:bg-brand-navy hover:text-white transition-all">
                Get Started
              </button>
            </div>

            {/* PRO TIER */}
            <div className="p-10 rounded-[40px] bg-brand-navy text-white shadow-2xl relative overflow-hidden flex flex-col justify-between transform lg:scale-105">
              <div className="absolute top-0 right-0 p-4">
                <span className="bg-brand-orange text-white text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest shadow-lg">Most Popular</span>
              </div>
              <div className="space-y-6 relative z-10">
                <div>
                  <h3 className="text-2xl font-black">Success Monthly</h3>
                  <div className="flex items-baseline gap-1 mt-2">
                    <span className="text-4xl font-black">$19</span>
                    <span className="text-white/40 text-sm font-bold">/ month</span>
                  </div>
                </div>
                <ul className="space-y-4">
                  {[
                    'Full AI Roadmap Generation',
                    'Unlimited Pro Mock Exams',
                    'AI-Powered Mistake Analysis',
                    'Priority Success Coaching',
                    'Exclusive Mastery Badges',
                  ].map((f, i) => (
                    <li key={i} className="flex gap-3 items-center text-sm font-medium text-white/70">
                      <CheckCircle2 className="w-4 h-4 text-brand-orange shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
              <button className="w-full mt-12 py-4 rounded-full bg-white text-brand-navy font-bold hover:bg-brand-orange hover:text-white transition-all relative z-10">
                Go Pro Now
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 12: FINAL CTA */}
      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto rounded-[48px] bg-brand-navy p-12 lg:p-24 relative overflow-hidden text-center text-white">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-brand-orange/10 blur-[120px] rounded-full" />
          <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-blue-500/10 blur-[100px] rounded-full" />
          
          <motion.div 
             initial={{ opacity: 0, y: 20 }}
             whileInView={{ opacity: 1, y: 0 }}
             className="relative z-10 max-w-2xl mx-auto"
          >
            <h2 className="text-5xl md:text-7xl font-extrabold tracking-tighter leading-none mb-8">
              Your GED Success Story Starts Today.
            </h2>
            <p className="text-xl text-white/60 mb-12 max-w-lg mx-auto">
              Build consistency, gain confidence, and move closer to passing every single day.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button onClick={() => setAppState('onboarding')} className="w-full sm:w-auto bg-brand-orange text-white px-12 py-5 rounded-full font-bold text-xl hover:bg-brand-orange/90 transition-all shadow-xl shadow-brand-orange/20 transform active:scale-95 flex items-center justify-center gap-2 group">
                Build My Study Plan <ArrowRight className="w-6 h-6 ml-2 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
            <p className="text-sm text-white/30 mt-8 font-medium">No credit card required • Start learning in 60 seconds</p>
          </motion.div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-20 px-6 max-w-7xl mx-auto border-t border-brand-navy/5">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-12">
          <div className="col-span-2 space-y-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-brand-navy rounded-lg flex items-center justify-center">
                <Target className="text-white w-5 h-5" />
              </div>
              <span className="font-bold text-xl tracking-tight text-brand-navy uppercase">AptivonAI</span>
            </div>
            <p className="text-sm text-brand-navy/50 max-w-xs leading-relaxed">
              The modern GED preparation platform built for adult learners returning to education.
            </p>
            <div className="flex items-center gap-4">
               {[1, 2, 3, 4].map(i => <div key={i} className="w-10 h-10 rounded-xl bg-brand-navy/5 border border-brand-navy/5 flex items-center justify-center hover:bg-brand-navy hover:text-white transition-all cursor-pointer"><Users className="w-4 h-4" /></div>)}
            </div>
          </div>
          
          <div>
            <h5 className="font-bold text-brand-navy mb-6">Product</h5>
            <ul className="space-y-4 text-sm text-brand-navy/60 font-medium">
              <li><a href="#" className="hover:text-brand-navy">Dashboard</a></li>
              <li><a href="#" className="hover:text-brand-navy">Study Roadmap</a></li>
              <li><a href="#" className="hover:text-brand-navy">Mock Exams</a></li>
              <li><a href="#" className="hover:text-brand-navy">Missions</a></li>
            </ul>
          </div>

          <div>
             <h5 className="font-bold text-brand-navy mb-6">System</h5>
             <ul className="space-y-4 text-sm text-brand-navy/60 font-medium">
               <li><a href="#" className="hover:text-brand-navy">How it works</a></li>
               <li><a href="#" className="hover:text-brand-navy">Success Stories</a></li>
               <li><a href="#" className="hover:text-brand-navy">Pricing</a></li>
               <li><a href="#" className="hover:text-brand-navy">Mobile App</a></li>
             </ul>
          </div>

          <div>
             <h5 className="font-bold text-brand-navy mb-6">Company</h5>
             <ul className="space-y-4 text-sm text-brand-navy/60 font-medium">
               <li><a href="#" className="hover:text-brand-navy">About Us</a></li>
               <li><a href="#" className="hover:text-brand-navy">Support Center</a></li>
               <li><a href="#" className="hover:text-brand-navy">Privacy Policy</a></li>
               <li><a href="#" className="hover:text-brand-navy">Terms of Service</a></li>
             </ul>
          </div>
        </div>
        
        <div className="mt-20 pt-8 border-t border-brand-navy/5 flex flex-col md:flex-row justify-between items-center gap-4 text-xs font-bold text-brand-navy/40 uppercase tracking-widest">
           <div>© 2026 AptivonAI Incorporated. All Rights Reserved.</div>
           <div className="flex gap-8">
             <a href="#">Security</a>
             <a href="#">Status</a>
             <a href="#">Cookies</a>
           </div>
        </div>
      </footer>

      {/* FLOATING ACTION */}
      <motion.button 
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        whileHover={{ scale: 1.1 }}
        className="fixed bottom-8 right-8 w-14 h-14 bg-brand-orange text-white rounded-full flex items-center justify-center shadow-2xl shadow-brand-orange/40 z-40 group overflow-hidden"
      >
        <Play className="w-5 h-5 ml-1 fill-current group-hover:scale-110 transition-transform" />
      </motion.button>
    </div>
  );
}
