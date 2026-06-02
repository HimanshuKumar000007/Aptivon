import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Target, 
  ArrowRight,
  Lock,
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
  ArrowLeft,
  CheckCircle2,
  Map,
  Flame,
  Zap,
  Layout,
  Sparkles,
  TrendingUp,
  Activity
} from 'lucide-react';

export const OnboardingFlow = ({ onComplete, onExit }: { onComplete: (data: any) => void, onExit: () => void }) => {
  const [step, setStep] = useState(1);
  const [data, setData] = useState({ 
    level: '',
    improvements: [] as string[],
    timeline: '', 
    subjects: [] as string[], 
    time: '', 
    struggle: '' 
  });
  
  const calculatedReadiness = data.level === 'beginner' ? 35 : data.level === 'advanced' ? 76 : 58;

  const subjectNameMap: Record<string, string> = {
    math: 'Math',
    reading: 'Reading',
    science: 'Science',
    social: 'Social Studies'
  };
  const primaryFocusSubjectName = subjectNameMap[data.subjects[0]] || 'Math';

  const getPrimaryFocusExplanation = () => {
    const count = data.subjects.length;
    if (count === 2) {
      return `We start with ${primaryFocusSubjectName} because it has the highest impact on your overall GED score.`;
    } else if (count === 3) {
      return `We start with ${primaryFocusSubjectName} first — mastering it unlocks faster progress across your other weak subjects.`;
    } else if (count === 4) {
      return `Since all subjects need work, we start with ${primaryFocusSubjectName} — it gives you the fastest readiness gain and builds confidence for the others.`;
    }
    return null;
  };
  const primaryFocusExplanation = getPrimaryFocusExplanation();

  const getPriorityNoteAndCount = () => {
    switch (data.time) {
      case '15_min':
        return {
          count: 1,
          note: "1 focused mission per day — quality over quantity."
        };
      case '30_min':
        return {
          count: 2,
          note: "2 missions per day keeps you on track for your timeline."
        };
      case '1_hour':
        return {
          count: 4,
          note: "4 missions per day for maximum readiness gains."
        };
      case 'flexible':
      default:
        return {
          count: 2,
          note: "Start with these — add more on days when you have extra time."
        };
    }
  };
  const { count: priorityCount, note: priorityNote } = getPriorityNoteAndCount();

  const priorityMissionsPool = [
    { t: `${primaryFocusSubjectName === 'Math' ? 'Algebra Basics: Linear Equations' : primaryFocusSubjectName === 'Reading' ? 'Reading Comprehension Drill' : primaryFocusSubjectName === 'Science' ? 'Science Experiment Variables' : 'Social Studies Document Analysis'}`, xp: 50, icon: primaryFocusSubjectName === 'Math' ? Calculator : primaryFocusSubjectName === 'Reading' ? BookOpen : primaryFocusSubjectName === 'Science' ? Microscope : Globe },
    { t: `${primaryFocusSubjectName === 'Reading' ? 'Math Core Practice' : 'Reading Comprehension Drill'}`, xp: 40, icon: primaryFocusSubjectName === 'Reading' ? Calculator : BookOpen },
    { t: `${primaryFocusSubjectName === 'Science' ? 'Social Studies Fact Check' : 'Science Experiment Variables'}`, xp: 30, icon: primaryFocusSubjectName === 'Science' ? Globe : Microscope },
    { t: 'GED Mini Mock Exam', xp: 150, icon: Layout }
  ];
  const priorityMissions = priorityMissionsPool.slice(0, priorityCount);
  
  // Transition state for adaptive reactions
  const [transitionMsg, setTransitionMsg] = useState('');

  // Step 8 loading points
  const [loadingStep, setLoadingStep] = useState(0);

  useEffect(() => {
    if (step === 8) {
      setLoadingStep(0);
      const intervals = [
        setTimeout(() => setLoadingStep(1), 1000),
        setTimeout(() => setLoadingStep(2), 2200),
        setTimeout(() => setLoadingStep(3), 3400),
        setTimeout(() => setLoadingStep(4), 4600),
        setTimeout(() => setLoadingStep(5), 5800),
        setTimeout(() => setStep(9), 7000), // Move to step 9
      ];
      return () => intervals.forEach(clearTimeout);
    }
  }, [step]);

  const handleSelection = (key: string, value: string, reaction: string, nextStep: number) => {
    setData(prev => ({ ...prev, [key]: value }));
    setTransitionMsg(reaction);
    setTimeout(() => {
      setTransitionMsg('');
      setStep(nextStep);
    }, 1800);
  };

  const handleMultiContinue = (reaction: string, nextStep: number) => {
    setTransitionMsg(reaction);
    setTimeout(() => {
      setTransitionMsg('');
      setStep(nextStep);
    }, 1800);
  };

  return (
    <div className="min-h-screen bg-bg-warm flex flex-col relative overflow-hidden">
      {/* Decorative bg */}
      <div className="fixed top-0 right-0 w-[500px] h-[500px] bg-brand-orange/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="fixed bottom-0 left-0 w-[500px] h-[500px] bg-brand-navy/5 blur-[120px] rounded-full pointer-events-none" />

      {/* Header */}
      <header className="fixed top-0 inset-x-0 p-6 flex justify-between items-center z-50">
        <button onClick={onExit} className="flex items-center gap-2 text-brand-navy/50 hover:text-brand-navy transition-colors font-bold text-sm">
          <ArrowLeft className="w-4 h-4" /> Exit
        </button>
        {step > 1 && step < 8 && (
           <div className="flex gap-1.5 items-center">
              {[2,3,4,5,6,7].map(s => (
                <div key={s} className={`w-6 sm:w-8 h-1.5 rounded-full transition-all ${s <= step ? 'bg-brand-orange' : 'bg-brand-navy/10'}`} />
              ))}
           </div>
        )}
        <div className="w-20" /> {/* Spacer */}
      </header>

      <AnimatePresence mode="wait">
        {transitionMsg ? (
          <motion.div 
            key="interstitial"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            className="m-auto w-full max-w-2xl px-6 relative z-10 flex flex-col items-center justify-center text-center"
          >
            <div className="w-20 h-20 bg-brand-orange/10 rounded-full flex items-center justify-center mb-8 relative after:absolute after:inset-0 after:rounded-full after:border after:border-brand-orange/30 after:animate-ping">
               <Sparkles className="w-10 h-10 text-brand-orange relative z-10" />
            </div>
            <h2 className="text-3xl md:text-4xl font-extrabold text-brand-navy leading-tight">{transitionMsg}</h2>
          </motion.div>
        ) : step === 1 ? (
          <motion.div 
            key="step1"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="m-auto max-w-2xl text-center px-6 relative z-10 w-full"
          >
            <div className="w-20 h-20 bg-white rounded-3xl shadow-premium border border-brand-navy/5 mx-auto flex items-center justify-center mb-8">
              <Target className="w-10 h-10 text-brand-orange" />
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold text-brand-navy tracking-tight mb-6 leading-tight">Turn scattered studying<br/>into structured progress.</h1>
            <p className="text-xl text-brand-navy/60 mb-10 leading-relaxed font-medium">Build study habits that actually stick. One focused mission at a time.</p>
            <button onClick={() => setStep(2)} className="bg-brand-navy text-white px-10 py-5 rounded-full font-bold text-xl hover:bg-brand-navy/90 shadow-xl hover:shadow-brand-navy/30 transition-all flex items-center gap-2 mx-auto transform active:scale-95 group">
              Begin My Roadmap <ArrowRight className="w-5 h-5 ml-1 group-hover:translate-x-1 transition-transform" />
            </button>
            <div className="mt-6 flex items-center justify-center gap-2 text-xs font-bold text-brand-navy/40 uppercase tracking-widest">
              <Lock className="w-3 h-3" />
              <span>No signup required • Takes under 2 minutes</span>
            </div>
          </motion.div>
        ) : step === 2 ? (
          <motion.div 
            key="step2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="m-auto w-full max-w-4xl px-6 relative z-10"
          >
            <h2 className="text-3xl md:text-4xl font-extrabold text-brand-navy tracking-tight text-center mb-12">What is your current level?</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
               {[
                 { id: 'beginner', title: 'Beginner', desc: 'Starting from scratch', icon: Compass, reaction: "Everyone starts somewhere. We'll build a strong foundation." },
                 { id: 'intermediate', title: 'Intermediate', desc: 'Need a refresher', icon: BrainCircuit, reaction: "Got it. We'll focus on closing your knowledge gaps." },
                 { id: 'advanced', title: 'Advanced', desc: 'Close to testing', icon: Target, reaction: "Almost there! We'll fine-tune your test-taking skills." },
               ].map(opt => (
                 <button 
                    key={opt.id}
                    onClick={() => handleSelection('level', opt.id, opt.reaction, 3)}
                    className={`text-left p-6 sm:p-8 rounded-3xl border-2 transition-all group flex flex-col items-center text-center gap-4
                      ${data.level === opt.id ? 'border-brand-orange bg-brand-peach/50 shadow-premium' : 'border-brand-navy/5 bg-white hover:border-brand-navy/20 hover:shadow-premium'}
                    `}
                 >
                   <div className="w-16 h-16 rounded-full bg-brand-navy/5 text-brand-navy group-hover:bg-brand-orange group-hover:text-white flex items-center justify-center shrink-0 transition-colors shadow-sm">
                      <opt.icon className="w-8 h-8" />
                   </div>
                   <div>
                     <h3 className="font-bold text-xl text-brand-navy mb-2">{opt.title}</h3>
                     <p className="text-brand-navy/60 font-medium text-sm leading-relaxed">{opt.desc}</p>
                   </div>
                 </button>
               ))}
            </div>
          </motion.div>
        ) : step === 3 ? (
          <motion.div 
            key="step3"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="m-auto w-full max-w-5xl px-6 pb-24 relative z-10"
          >
            <h2 className="text-3xl md:text-4xl font-extrabold text-brand-navy tracking-tight text-center mb-12">What areas would you most like to improve?</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-10">
               {[
                 { id: 'basic_skills', title: 'Basic Skills', desc: 'Foundational concepts', icon: BookOpen },
                 { id: 'theoretical', title: 'Theoretical Knowledge', desc: 'Deeper understanding', icon: BrainCircuit },
                 { id: 'question_answering', title: 'Question Answering', desc: 'Strategies to solve correctly', icon: Target },
                 { id: 'quick_answer', title: 'Quick Answering', desc: 'Speed and accuracy', icon: Zap },
                 { id: 'time_limit', title: 'Time Limit Tests', desc: 'Pacing for the real exam', icon: Timer },
                 { id: 'practice_test', title: 'Practice Tests', desc: 'Simulated exam environments', icon: Layout },
                 { id: 'weaknesses', title: 'Weaknesses', desc: 'Targeting specific blind spots', icon: TrendingUp },
               ].map(opt => {
                 const isSelected = data.improvements.includes(opt.id);
                 return (
                 <button 
                    key={opt.id}
                    onClick={() => {
                       const improvements = isSelected 
                         ? data.improvements.filter(i => i !== opt.id)
                         : [...data.improvements, opt.id];
                       setData({...data, improvements});
                    }}
                    className={`text-left p-5 rounded-2xl border-2 transition-all group flex items-start gap-4 relative overflow-hidden
                      ${isSelected ? 'border-brand-orange bg-brand-peach/20 shadow-premium' : 'border-brand-navy/5 bg-white hover:border-brand-navy/20 hover:shadow-premium'}`}
                 >
                   <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-colors shadow-sm z-10 ${isSelected ? 'bg-brand-orange text-white' : 'bg-brand-navy/5 text-brand-navy group-hover:bg-brand-navy group-hover:text-white'}`}>
                      <opt.icon className="w-5 h-5" />
                   </div>
                   <div className="z-10 flex-1">
                     <h3 className="font-bold text-[15px] leading-snug text-brand-navy mb-1">{opt.title}</h3>
                     <p className="text-[13px] text-brand-navy/60 font-medium leading-tight">{opt.desc}</p>
                   </div>
                   <div className={`absolute top-4 right-4 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors z-10
                      ${isSelected ? 'bg-brand-orange border-brand-orange' : 'border-brand-navy/10 group-hover:border-brand-navy/30'}`}>
                      {isSelected && <CheckCircle2 className="w-3 h-3 text-white" />}
                   </div>
                 </button>
               )})}
            </div>
            <div className="flex justify-center flex-col items-center gap-4 fixed bottom-0 inset-x-0 p-6 bg-gradient-to-t from-bg-warm via-bg-warm to-transparent backdrop-blur-md z-50">
              <button 
                onClick={() => handleMultiContinue("Excellent. We'll tailor your missions to focus on these areas.", 4)} 
                disabled={data.improvements.length === 0}
                className="bg-brand-navy text-white px-12 py-4 rounded-full font-bold text-xl hover:bg-brand-navy/90 shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all transform active:scale-95 group flex items-center gap-2"
              >
                Continue <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </motion.div>
        ) : step === 4 ? (
          <motion.div 
            key="step4"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="m-auto w-full max-w-3xl px-6 relative z-10"
          >
            <h2 className="text-3xl md:text-4xl font-extrabold text-brand-navy tracking-tight text-center mb-12">When are you planning to take the GED?</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               {[
                 { id: '30_days', title: 'In 30 days', desc: 'Fast-track focused roadmap', icon: Rocket, reaction: "Got it. We'll prioritize high-impact exam skills first." },
                 { id: '2_months', title: 'In 2 months', desc: 'Balanced weekly study pace', icon: Calendar, reaction: "Perfect. We'll balance your weekly pace for total readiness." },
                 { id: '3_6_months', title: 'In 3–6 months', desc: 'Steady, comprehensive prep', icon: Clock, reaction: "Great. We can build a deep, comprehensive mastery plan." },
                 { id: 'exploring', title: 'Just exploring for now', desc: 'No pressure — explore at your own speed', icon: Compass, reaction: "No pressure. We'll start with the foundational essentials." },
               ].map(opt => (
                 <button 
                    key={opt.id}
                    onClick={() => handleSelection('timeline', opt.id, opt.reaction, 5)}
                    className={`text-left p-6 rounded-3xl border-2 transition-all group flex items-start gap-5
                      ${data.timeline === opt.id ? 'border-brand-orange bg-brand-peach/50 shadow-premium' : 'border-brand-navy/5 bg-white hover:border-brand-navy/20 hover:shadow-premium'}
                    `}
                 >
                   <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition-colors
                     ${data.timeline === opt.id ? 'bg-brand-orange text-white shadow-lg' : 'bg-brand-blue-soft text-brand-navy group-hover:bg-brand-navy group-hover:text-white'}
                   `}>
                      <opt.icon className="w-6 h-6" />
                   </div>
                   <div>
                     <h3 className="text-lg font-bold text-brand-navy mb-1">{opt.title}</h3>
                     <p className="text-sm font-medium text-brand-navy/50">{opt.desc}</p>
                   </div>
                 </button>
               ))}
            </div>
          </motion.div>
        ) : step === 5 ? (
          <motion.div 
            key="step5"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="m-auto w-full max-w-4xl px-6 pb-24 relative z-10"
          >
            <h2 className="text-3xl md:text-4xl font-extrabold text-brand-navy tracking-tight text-center mb-12">Which subjects feel hardest right now?</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
               {[
                 { id: 'math', title: 'Mathematical Reasoning', desc: 'Algebra, equations, problem solving', icon: Calculator },
                 { id: 'reading', title: 'Reading & Writing', desc: 'Reading comprehension & grammar', icon: BookOpen },
                 { id: 'science', title: 'Science', desc: 'Scientific methods & life science', icon: Microscope },
                 { id: 'social', title: 'Social Studies', desc: 'History, economics & geography', icon: Globe },
               ].map(opt => {
                  const isSelected = data.subjects.includes(opt.id);
                  return (
                    <button 
                       key={opt.id}
                       onClick={() => {
                         setData(prev => ({
                           ...prev, 
                           subjects: isSelected 
                             ? prev.subjects.filter(s => s !== opt.id) 
                             : [...prev.subjects, opt.id]
                         }))
                       }}
                       className={`text-left p-6 rounded-3xl border-2 transition-all group flex items-start gap-4 relative overflow-hidden
                         ${isSelected ? 'border-brand-orange bg-white shadow-premium' : 'border-brand-navy/5 bg-white/60 hover:border-brand-navy/20 hover:bg-white'}
                       `}
                    >
                      {isSelected && <div className="absolute inset-0 bg-brand-peach/10 pointer-events-none" />}
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition-all z-10
                        ${isSelected ? 'bg-brand-orange text-white shadow-lg scale-110' : 'bg-bg-warm border border-brand-navy/10 text-brand-navy/60 group-hover:text-brand-navy group-hover:bg-brand-blue-soft'}
                      `}>
                        <opt.icon className="w-6 h-6" />
                      </div>
                      <div className="z-10 flex-1">
                        <h3 className={`text-lg font-bold mb-1 transition-colors ${isSelected ? 'text-brand-navy' : 'text-brand-navy'}`}>{opt.title}</h3>
                        <p className={`text-sm font-medium transition-colors ${isSelected ? 'text-brand-navy/70' : 'text-brand-navy/50'}`}>{opt.desc}</p>
                      </div>
                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center mt-3 shrink-0 transition-all z-10
                         ${isSelected ? 'bg-brand-orange border-brand-orange' : 'border-brand-navy/10 group-hover:border-brand-navy/30'}`}>
                         {isSelected && <CheckCircle2 className="w-4 h-4 text-white" />}
                      </div>
                    </button>
                  );
               })}
            </div>
            <div className="flex justify-center flex-col items-center gap-4 fixed bottom-0 inset-x-0 p-6 bg-gradient-to-t from-bg-warm via-bg-warm to-transparent backdrop-blur-md z-50">
              <button 
                onClick={() => handleMultiContinue("Matching topics to official GED objectives...", 6)} 
                disabled={data.subjects.length === 0}
                className="bg-brand-navy text-white px-12 py-4 rounded-full font-bold text-xl hover:bg-brand-navy/90 shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all transform active:scale-95 group flex items-center gap-2"
              >
                Continue <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              <span className="text-[10px] font-black text-brand-navy/40 uppercase tracking-widest">Select at least one to continue</span>
            </div>
          </motion.div>
        ) : step === 6 ? (
          <motion.div 
            key="step6"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="m-auto w-full max-w-3xl px-6 relative z-10"
          >
            <div className="text-center mb-12 space-y-4">
              <h2 className="text-3xl md:text-4xl font-extrabold text-brand-navy tracking-tight">How does studying usually fit into your day?</h2>
              <p className="text-lg font-medium text-brand-navy/60 max-w-xl mx-auto leading-relaxed">Small daily consistency beats burnout. We’ll build your roadmap around your real life.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
               {[
                 { id: '15_min', title: '15 min/day', desc: 'Bite-sized micro-lessons', icon: Timer, reaction: "Awesome. We'll design shorter, high-focus daily missions." },
                 { id: '30_min', title: '30 min/day', desc: 'Steady, focused growth', icon: Hourglass, reaction: "Perfect. 30 minutes a day compounds incredibly fast." },
                 { id: '1_hour', title: '1 hour/day', desc: 'Deep dive focus blocks', icon: Flame, reaction: "Love the dedication. We'll schedule deep-dive focus blocks." },
                 { id: 'flexible', title: 'Flexible schedule', desc: 'I study when I can catch a break', icon: Zap, reaction: "No problem. We'll build missions you can complete anytime." },
               ].map(opt => (
                 <button 
                    key={opt.id}
                    onClick={() => handleSelection('time', opt.id, opt.reaction, 7)}
                    className="text-left p-6 rounded-3xl border-2 border-brand-navy/5 bg-white hover:border-brand-orange hover:bg-brand-peach/20 hover:shadow-premium transition-all group flex items-start gap-4"
                 >
                   <div className="w-12 h-12 rounded-2xl bg-brand-blue-soft text-brand-navy group-hover:bg-brand-orange group-hover:text-white flex items-center justify-center shrink-0 transition-colors shadow-sm">
                      <opt.icon className="w-6 h-6" />
                   </div>
                   <div>
                     <h3 className="text-lg font-bold text-brand-navy mb-1 group-hover:text-brand-orange transition-colors">{opt.title}</h3>
                     <p className="text-sm font-medium text-brand-navy/50">{opt.desc}</p>
                   </div>
                 </button>
               ))}
            </div>
          </motion.div>
        ) : step === 7 ? (
          <motion.div 
            key="step7"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="m-auto w-full max-w-4xl px-6 relative z-10"
          >
            <div className="text-center mb-12 space-y-4">
              <h2 className="text-3xl md:text-5xl font-extrabold text-brand-navy tracking-tight">What’s been holding you back the most?</h2>
              <p className="text-xl font-medium text-brand-navy/60">It's okay. Building the right path starts with understanding the roadblocks.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
               {[
                 { id: 'dont_know_start', title: 'I don’t know what to study', icon: Map, reaction: "We've got you. We'll map out every single step from zero." },
                 { id: 'struggle_math', title: 'I struggle with math', icon: Calculator, reaction: "Math is tough. We'll break it down step-by-step for you." },
                 { id: 'lose_motivation', title: 'I lose motivation quickly', icon: BatteryLow, reaction: "Then we'll focus on shorter daily wins and streak-based progress." },
                 { id: 'failed_before', title: 'I failed before', icon: AlertTriangle, reaction: "Past attempts don't define you. This new system is built differently." },
                 { id: 'run_out_time', title: 'I run out of time on tests', icon: Timer, reaction: "Understood. We'll build timed drills into your daily missions." },
                 { id: 'forget_learn', title: 'I forget what I learn', icon: BrainCircuit, reaction: "We'll use spaced repetition to make sure the knowledge sticks." },
               ].map(opt => (
                 <button 
                    key={opt.id}
                    onClick={() => handleSelection('struggle', opt.id, opt.reaction, 8)}
                    className="text-left p-6 sm:p-8 rounded-[32px] border border-brand-navy/5 bg-white hover:border-brand-orange hover:shadow-premium transition-all duration-300 group flex flex-col items-center text-center gap-4 hover:-translate-y-1"
                 >
                   <div className="w-16 h-16 rounded-full bg-brand-blue-soft/50 group-hover:bg-brand-peach flex items-center justify-center shrink-0 transition-colors">
                      <opt.icon className="w-8 h-8 text-brand-navy/40 group-hover:text-brand-orange transition-colors" />
                   </div>
                   <h3 className="text-base font-bold text-brand-navy leading-snug group-hover:text-brand-orange transition-colors">{opt.title}</h3>
                 </button>
               ))}
            </div>
          </motion.div>
        ) : step === 8 ? (
          <motion.div 
            key="step8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="m-auto w-full max-w-lg px-6 relative z-10"
          >
            <div className="bg-brand-navy p-10 md:p-14 rounded-[48px] shadow-2xl relative overflow-hidden">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-brand-orange/15 blur-[80px] rounded-full animate-pulse" />
              
              <div className="relative z-10 flex flex-col items-center">
                <div className="relative mb-10">
                   <div className="w-20 h-20 bg-white/10 rounded-full animate-ping absolute inset-0" />
                   <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center relative backdrop-blur-sm">
                      <Loader2 className="w-10 h-10 text-brand-orange animate-spin" />
                   </div>
                </div>
                
                <h2 className="text-3xl font-extrabold text-white text-center mb-10 tracking-tight leading-tight">
                   {loadingStep < 3 ? "Building Your Plan..." : "Finalizing Roadmap..."}
                </h2>
                
                <div className="space-y-6 w-full max-w-sm">
                  {[
                    'Calculating ideal study intensity...',
                    'Matching weak topics to GED objectives...',
                    'Estimating readiness timeline...',
                    'Balancing workload for consistency...',
                    'Preparing your daily mission sequence...',
                  ].map((text, i) => (
                     <div key={i} className={`flex items-center gap-4 transition-all duration-700 transform ${loadingStep > i ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-4'}`}>
                       <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors duration-500 ${loadingStep > i ? 'bg-green-500 text-white shadow-[0_0_15px_rgba(34,197,94,0.4)]' : 'bg-white/10 text-transparent'}`}>
                          <CheckCircle2 className="w-5 h-5" />
                       </div>
                       <span className="text-[13px] font-bold text-white/90">{text}</span>
                     </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        ) : step === 9 ? (
          <motion.div 
            key="step9"
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="m-auto w-full max-w-6xl px-6 py-12 relative z-10 min-h-screen flex flex-col justify-center"
          >
            <div className="text-center mb-10">
              <motion.div 
                initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', bounce: 0.5 }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-100/80 backdrop-blur-sm border border-green-200 text-green-700 text-[11px] font-black uppercase tracking-[0.2em] mb-6 shadow-sm"
              >
                <CheckCircle2 className="w-4 h-4" /> Roadmap Generated
              </motion.div>
              <h2 className="text-4xl md:text-6xl font-extrabold text-brand-navy tracking-tight mb-4 leading-tight">Your path to passing <br className="hidden md:block"/>is mapped out.</h2>
              <p className="text-xl text-brand-navy/60 font-medium max-w-2xl mx-auto">Based on your timeline, students following this exact pace improve 12–18% within 3 weeks.</p>
            </div>

            <div className="bg-white rounded-[48px] p-6 sm:p-10 lg:p-12 shadow-premium border border-brand-navy/5 grid grid-cols-1 lg:grid-cols-3 gap-10 lg:gap-16">
               <div className="lg:col-span-1 flex flex-col justify-between space-y-8 lg:pr-6 lg:border-r border-brand-navy/5">
                  <div className="space-y-8">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <Calendar className="w-4 h-4 text-brand-orange" />
                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-brand-navy/40">Goal</span>
                      </div>
                      <div className="text-2xl font-extrabold text-brand-navy bg-bg-warm px-4 py-3 rounded-2xl border border-brand-navy/5">Pass GED in {data.timeline === '30_days' ? '4 weeks' : data.timeline === '2_months' ? '8 weeks' : '12+ weeks'}</div>
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                         <Timer className="w-4 h-4 text-brand-orange" />
                         <span className="text-[10px] font-black uppercase tracking-[0.2em] text-brand-navy/40">Daily Target</span>
                      </div>
                      <div className="text-xl font-bold text-brand-navy bg-bg-warm px-4 py-3 rounded-2xl border border-brand-navy/5">{data.time === '15_min' ? '15 mins/day' : data.time === '30_min' ? '30 mins/day' : data.time === '1_hour' ? '60 mins/day' : 'Flexible Target'}</div>
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                         <Target className="w-4 h-4 text-brand-orange" />
                         <span className="text-[10px] font-black uppercase tracking-[0.2em] text-brand-navy/40">Primary Focus</span>
                      </div>
                      <div className="text-xl font-bold text-brand-navy capitalize bg-bg-warm px-4 py-3 rounded-2xl border border-brand-navy/5">
                         {data.subjects.length > 0 ? data.subjects[0].replace('_', ' ') : 'Mathematical Reasoning'}
                      </div>
                      {primaryFocusExplanation && (
                        <div className="text-[12px] text-brand-navy/40 mt-2 font-medium leading-tight text-left">
                          {primaryFocusExplanation}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="pt-8">
                     <div className="text-[10px] font-black uppercase tracking-[0.2em] text-brand-navy/40 mb-3 flex justify-between">
                        <span>Estimated Readiness</span>
                        <span className="text-brand-navy/40 font-bold">Projected first-week gain</span>
                     </div>
                     <div className="flex items-end gap-2 mb-4">
                        <div className="text-6xl font-black text-brand-navy leading-none tracking-tighter">{calculatedReadiness}%</div>
                     </div>
                     <div className="w-full h-4 bg-brand-navy/5 rounded-full overflow-hidden relative">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${calculatedReadiness}%` }}
                          transition={{ delay: 0.5, duration: 1, ease: "easeOut" }}
                          className="h-full bg-gradient-to-r from-brand-orange to-orange-400 rounded-full" 
                        />
                     </div>
                  </div>
               </div>

               <div className="lg:col-span-2 flex flex-col justify-between relative">
                  <div className="absolute -top-10 -right-10 w-64 h-64 bg-brand-orange/5 blur-[80px] rounded-full pointer-events-none" />
                  
                  <div>
                    <h3 className="text-xs font-black text-brand-navy/40 uppercase tracking-[0.2em] mb-6">This Week’s Priority Missions</h3>
                    <div className="space-y-4 relative z-10">
                        {priorityMissions.map((m, i) => (
                          <motion.div 
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.6 + (i * 0.1) }}
                            key={i} 
                            className="bg-bg-warm hover:bg-white p-5 rounded-3xl border border-brand-navy/5 hover:border-brand-orange/20 shadow-sm hover:shadow-premium transition-all flex items-center justify-between group cursor-pointer"
                          >
                            <div className="flex items-center gap-5">
                               <div className="w-14 h-14 rounded-2xl bg-brand-navy flex items-center justify-center text-white shadow-lg group-hover:scale-105 transition-transform">
                                 <m.icon className="w-6 h-6" />
                               </div>
                               <div>
                                 <div className="font-bold text-brand-navy md:text-lg mb-1 leading-tight group-hover:text-brand-orange transition-colors">{m.t}</div>
                                 <div className="text-xs font-medium text-brand-navy/40">Est. 15 mins</div>
                               </div>
                            </div>
                            <div className="hidden sm:flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-peach text-brand-orange text-xs font-black uppercase tracking-widest border border-brand-orange/10">
                              +{m.xp} XP
                            </div>
                          </motion.div>
                        ))}
                     </div>
                     {priorityNote && (
                       <div className="text-center text-[12px] text-brand-navy/40 mt-4 font-semibold">
                         {priorityNote}
                       </div>
                     )}
                  </div>

                  <div className="mt-12 flex flex-col gap-4 relative z-10">
                     <button onClick={() => onComplete(data)} className="w-full bg-brand-navy text-white px-8 py-6 rounded-full font-bold text-xl hover:bg-brand-navy/90 shadow-2xl shadow-brand-navy/20 transition-all flex justify-center items-center gap-3 group transform active:scale-95">
                        Start My First Mission 
                        <span className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center group-hover:bg-white/20 transition-colors">
                           <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </span>
                     </button>
                     <p className="text-[10px] font-black text-brand-navy/30 uppercase tracking-[0.2em] text-center flex justify-center items-center gap-2">
                       <Zap className="w-3 h-3" />
                       Your personalized roadmap updates as you improve
                     </p>
                  </div>
               </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
};
