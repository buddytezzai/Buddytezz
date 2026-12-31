
import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { motion, useReducedMotion } from 'framer-motion';
import { Zap, Cpu, Settings, Target, ArrowRight, CheckCircle2, Film } from 'lucide-react';
import ServiceHeader from '@/components/ServiceHeader.jsx';
import ImageShowcase from '@/components/ImageShowcase.jsx';
import ServiceROICalculator from '@/components/ServiceROICalculator.jsx';
import ServiceCTA from '@/components/ServiceCTA.jsx';
import Footer from '@/components/Footer.jsx';
import SocialLinks from '@/components/SocialLinks.jsx';
import { useParallax } from '@/hooks/useParallax.js';
import { floatingAnimation } from '@/lib/animations.js';

const FanPageDistributionAnimation = () => {
  const shouldReduceMotion = useReducedMotion();
  const pages = Array.from({ length: 20 }, (_, i) => ({
    id: i,
    platform: i < 10 ? 'YT' : 'IG',
  }));

  return (
    <div className="relative w-full h-full min-h-[260px] rounded-2xl bg-[#0b1324] border border-[#358CFF]/30 p-5 flex flex-col justify-between overflow-hidden">
      <div className="flex items-center justify-between text-xs text-slate-300 mb-3">
        <span className="font-semibold text-white">1 Clip → 20 Fan Pages</span>
        <span className="text-[#358CFF] font-medium">10 YT + 10 IG</span>
      </div>

      <div className="flex items-center gap-4 my-auto">
        {/* Source Clip Node */}
        <motion.div
          animate={shouldReduceMotion ? {} : { scale: [1, 1.05, 1] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          className="shrink-0 w-20 h-20 rounded-2xl bg-[#358CFF]/15 border border-[#358CFF] flex flex-col items-center justify-center shadow-[0_0_25px_rgba(53,140,255,0.35)]"
        >
          <Film className="w-7 h-7 text-[#358CFF] mb-1" />
          <span className="text-[11px] font-semibold text-white">Your Clip</span>
        </motion.div>

        {/* Flow Indicator */}
        <div className="relative flex-1 h-12 flex items-center justify-center min-w-[36px]">
          <div className="w-full h-[2px] bg-[#358CFF]/25 rounded-full overflow-hidden relative">
            {!shouldReduceMotion && (
              <motion.div
                className="absolute top-0 left-0 h-full w-1/2 bg-gradient-to-r from-transparent via-[#358CFF] to-white"
                animate={{ x: ['-100%', '200%'] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: 'linear' }}
              />
            )}
          </div>
        </div>

        {/* 20 Destination Pages Grid */}
        <div className="grid grid-cols-5 gap-2 shrink-0">
          {pages.map((page, idx) => (
            <motion.div
              key={page.id}
              animate={
                shouldReduceMotion
                  ? {}
                  : {
                      borderColor: ['rgba(53,140,255,0.25)', 'rgba(53,140,255,0.9)', 'rgba(53,140,255,0.25)'],
                      backgroundColor: ['rgba(53,140,255,0.06)', 'rgba(53,140,255,0.22)', 'rgba(53,140,255,0.06)'],
                    }
              }
              transition={{
                duration: 2.4,
                repeat: Infinity,
                delay: (idx % 5) * 0.18 + Math.floor(idx / 5) * 0.12,
                ease: 'easeInOut',
              }}
              className="w-9 h-9 rounded-lg border border-[#358CFF]/30 bg-[#358CFF]/10 flex items-center justify-center text-[10px] font-bold text-white"
            >
              {page.platform}
            </motion.div>
          ))}
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-slate-300">
        <span>2 posts/day per page</span>
        <span className="text-white font-semibold">Up to 40 posts/day</span>
      </div>
    </div>
  );
};

const AIAutomationPage = () => {
  const heroRef = useRef(null);
  const y = useParallax(heroRef, 150);


  const calcInputs = [
    { id: 'tasks', label: 'Monthly Tasks', min: 100, max: 10000, step: 100, default: 1000, prefix: '', suffix: '' },
    { id: 'hours', label: 'Hours per Task', min: 0.1, max: 5, step: 0.1, default: 0.5, prefix: '', suffix: 'h' },
    { id: 'rate', label: 'Hourly Rate', min: 10, max: 150, step: 5, default: 25, isCurrency: true }
  ];

  const calculateROI = (vals) => {
    const totalHours = vals.tasks * vals.hours;
    const hoursSaved = totalHours * 0.8; // Assume 80% automation
    const costSaved = hoursSaved * vals.rate;
    return {
      time_saved: Math.round(hoursSaved),
      cost_savings: Math.round(costSaved),
      roi_percentage: 350 // Fixed example ROI
    };
  };

  const calcResults = [
    { id: 'time_saved', label: 'Hours Saved / Mo', icon: Settings, prefix: '', suffix: 'h' },
    { id: 'cost_savings', label: 'Cost Savings / Mo', icon: Target, isCurrency: true },
    { id: 'roi_percentage', label: 'Estimated ROI', icon: Zap, prefix: '', suffix: '%', colorClass: 'text-[hsl(var(--accent))]' }
  ];

  return (
    <div className="min-h-screen bg-[hsl(var(--background))]">
      <Helmet><title>AI Automation Systems | Buddy Tezz AI</title></Helmet>
      <ServiceHeader />
      
      {/* Hero Section */}
      <section ref={heroRef} className="relative h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0 bg-gradient-to-br from-[hsl(var(--background))] via-[hsl(var(--muted))] to-[hsl(var(--background))]" />
        
        {/* Floating Icons */}
        <div className="absolute inset-0 z-10 pointer-events-none">
          {[Zap, Cpu, Settings, Target].map((Icon, i) => (
            <motion.div
              key={i}
              variants={floatingAnimation}
              initial="initial"
              animate="animate"
              style={{
                position: 'absolute',
                top: `${20 + Math.random() * 60}%`,
                left: `${10 + Math.random() * 80}%`,
                animationDelay: `${i * 0.5}s`
              }}
              className="p-4 glass-card rounded-2xl text-[hsl(var(--primary))] opacity-50"
            >
              <Icon size={32} />
            </motion.div>
          ))}
        </div>

        <motion.div style={{ y }} className="relative z-20 text-center px-4 max-w-5xl mx-auto">
          <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8 }} className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card border-glow mb-6">
            <Zap className="w-4 h-4 text-[hsl(var(--primary))]" />
            <span className="text-sm font-medium text-white">Intelligent Workflows</span>
          </motion.div>
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 tracking-tight">
            Automate the mundane.<br/><span className="text-glow text-[hsl(var(--primary))]">Accelerate the extraordinary.</span>
          </h1>
          <p className="text-xl text-[hsl(var(--muted-foreground))] max-w-2xl mx-auto">
            Custom AI agents and automation pipelines that work 24/7, eliminating human error and scaling your operations infinitely.
          </p>
        </motion.div>
      </section>

      <ImageShowcase 
        title="🤖 AI automation showcase"
        subtitle="See how we leverage AI and low-code tools to eliminate manual work and boost efficiency."
        featuredContent={
          <Link
            to="/services/ai-automation/fan-page-automation"
            className="block group rounded-3xl glass-card border-glow p-7 md:p-10 hover:-translate-y-1 transition-all duration-300"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-5">
                <h3 className="text-3xl md:text-4xl font-bold text-white group-hover:text-[#358CFF] transition-colors">
                  Fan page automation
                </h3>
                <p className="text-base md:text-lg text-[hsl(var(--muted-foreground))] leading-relaxed">
                  Send us your clips. They go out on 10 YouTube and 10 Instagram fan pages, two posts a day on each, with titles, descriptions and tags written for you.
                </p>
                <ul className="space-y-2.5 text-sm md:text-base text-slate-200">
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-[#358CFF] shrink-0" />
                    <span>20 pages set up and run for you</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-[#358CFF] shrink-0" />
                    <span>Up to 40 posts going out every day</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-[#358CFF] shrink-0" />
                    <span>Every post tracked in one sheet</span>
                  </li>
                </ul>
                <div className="pt-2">
                  <span className="inline-flex items-center gap-2 glow-button text-white font-semibold px-7 py-3.5 rounded-xl text-base">
                    See the full plan
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>
              </div>
              <div className="lg:col-span-5">
                <FanPageDistributionAnimation />
              </div>
            </div>
          </Link>
        }
        items={[
          {
            type: 'video',
            id: 'AYJiF8v3da4',
            title: 'Automate WhatsApp Orders with n8n Google Sheets',
            description: 'A seamless end-to-end order management system that handles customers on WhatsApp automatically.'
          },
          {
            type: 'video',
            id: 'QO5iuAmbAe4',
            title: 'Content Posting Automation',
            description: 'Automated distribution systems that keep your social presence active 24/7 without manual effort.'
          },
          {
            type: 'image',
            image: '/images/ai_automation_workflow.png',
            title: 'Helping Your Existing Team to Use AI Properly',
            description: 'Deep-dive training and workflow integration for sustainable business growth.'
          }
        ]}
      />

      <ServiceROICalculator 
        title="AI Automation ROI Calculator"
        description="See how much time and money you can save by automating repetitive tasks."
        inputs={calcInputs}
        calculateResults={calculateROI}
        resultsConfig={calcResults}
      />

      <ServiceCTA 
        headline="Ready to automate?"
        subheadline="Let's build your AI workforce today."
      />

      <section className="py-12 border-t border-white/5 bg-[hsl(var(--background))]">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h3 className="text-2xl font-bold text-white mb-6 font-['Outfit']">Follow our journey</h3>
          <SocialLinks className="justify-center" iconSize={24} />
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default AIAutomationPage;
