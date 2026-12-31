import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  AlertCircle,
  Calendar,
  CheckCircle2,
  ChevronRight,
  FileText,
  FolderUp,
  Loader2,
  Lock,
  Send,
  Sheet,
} from 'lucide-react';
import ServiceHeader from '@/components/ServiceHeader.jsx';
import Footer from '@/components/Footer.jsx';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from '@/components/ui/accordion';

// ── Editable Projected Growth Data ───────────────────────────────────────────
const PROJECTED_GROWTH_CHARTS = {
  views: {
    title: 'Projected views per month',
    points: [
      { label: 'Start', value: 0, display: '0' },
      { label: 'Month 1', value: 1_000_000, display: '1M' },
      { label: 'Month 2', value: 2_000_000, display: '2M' },
      { label: 'Month 3', value: 4_000_000, display: '4M' },
      { label: 'Month 4', value: 8_000_000, display: '8M' },
    ],
  },
  subscribers: {
    title: 'Projected subscriber growth',
    points: [
      { label: 'Start', value: 0, display: '0' },
      { label: 'Month 1', value: 1_000, display: '1K' },
      { label: 'Month 2', value: 10_000, display: '10K' },
      { label: 'Month 3', value: 20_000, display: '20K' },
      { label: 'Month 4', value: 50_000, display: '50K' },
      { label: 'Month 5', value: 70_000, display: '70K' },
      { label: 'Month 6', value: 1_000_000, display: '1M' },
    ],
  },
};

const HOW_IT_WORKS_STEPS = [
  {
    step: '1',
    icon: FolderUp,
    title: 'You share clips',
    description: 'Drop them in a shared Google Drive folder.',
  },
  {
    step: '2',
    icon: Calendar,
    title: 'We plan the calendar',
    description: 'Every clip gets a page and a time slot.',
  },
  {
    step: '3',
    icon: FileText,
    title: 'We write the metadata',
    description: 'A hook title, full description and tags for each post.',
  },
  {
    step: '4',
    icon: Send,
    title: 'The automation publishes',
    description: 'Two posts a day on every page, on schedule.',
  },
  {
    step: '5',
    icon: Sheet,
    title: 'You track it',
    description: 'Status and link for every post, in one sheet.',
  },
];

const WHAT_YOU_GET = [
  'Setup and running of 10 YouTube and 10 Instagram pages',
  '2 posts per page, per day: about 1,200 posts a month',
  'SEO title, description and tags on every post',
  'All automation, cloud and platform charges',
  'Content calendar and upload tracking',
];

const ADD_ONS = [
  'Clip making from your long videos',
  'Pages beyond the first 20',
  'Other distribution platforms',
];

const BENEFITS = [
  {
    title: 'More ways to be found',
    description:
      'Hundreds of titled, tagged videos carry your name and topics into YouTube, Instagram and Google search.',
  },
  {
    title: 'Viewers sent to your main channel',
    description: 'Every description links back to it.',
  },
  {
    title: 'Something to offer your guests',
    description: 'You can charge guests for reel promotion across all 20 pages.',
  },
  {
    title: 'You learn what works',
    description:
      'Two posts a day on 20 pages shows quickly which hooks and topics land.',
  },
];

const FAQS = [
  {
    q: 'Who makes the clips?',
    a: 'You do, and we handle everything after that. If you would rather hand over full episodes, clip making is an add-on we quote separately.',
  },
  {
    q: 'Do you guarantee views or subscribers?',
    a: 'No. Reach depends on the clips and on how each one performs. What we commit to is the posting: two a day, per page, on schedule.',
  },
  {
    q: 'Is this a one-time payment?',
    a: 'No, it is a monthly service. The price covers running all 20 pages for the month.',
  },
  {
    q: 'What happens after I pay?',
    a: 'You get a confirmation email, and we contact you to set up a kick-off call and agree on your niche, tone and posting times. Then we connect the 20 pages, you share clips, and posting starts.',
  },
];

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

function trackAnalytics(metaEvent, gtmEvent, params = {}) {
  try {
    if (typeof window.fbq === 'function') {
      window.fbq('track', metaEvent, params);
    }
  } catch (e) {
    // Ignore tracking errors
  }
  try {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: gtmEvent, ...params });
  } catch (e) {
    // Ignore tracking errors
  }
}

const GrowthLineChart = ({ title, points, staggerLabels = false }) => {
  const containerRef = useRef(null);
  const isInView = useInView(containerRef, { once: true, amount: 0.35 });
  const shouldReduceMotion = useReducedMotion();

  const width = 560;
  const height = 260;
  const padLeft = 36;
  const padRight = 36;
  const padTop = 36;
  const padBottom = 46;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const maxVal = Math.max(...points.map((p) => p.value), 1);

  const coords = points.map((p, idx) => {
    const x =
      points.length === 1
        ? padLeft + plotW / 2
        : padLeft + (idx / (points.length - 1)) * plotW;
    const y = padTop + plotH - (p.value / maxVal) * plotH;
    return { ...p, x, y, idx };
  });

  const linePath = coords
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');

  const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`;

  const gradId = title.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  return (
    <div
      ref={containerRef}
      className="glass-card border-glow rounded-3xl p-6 md:p-8 flex flex-col"
    >
      <h3 className="text-xl md:text-2xl font-bold text-white mb-4">{title}</h3>
      <div className="w-full">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto overflow-visible"
          role="img"
          aria-label={title}
        >
          <defs>
            <linearGradient id={`area-${gradId}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#358CFF" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#358CFF" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Horizontal baseline & subtle gridlines */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
            const gy = padTop + plotH * (1 - ratio);
            return (
              <line
                key={ratio}
                x1={padLeft}
                y1={gy}
                x2={padLeft + plotW}
                y2={gy}
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="1"
              />
            );
          })}

          {/* Area under line */}
          <motion.path
            d={areaPath}
            fill={`url(#area-${gradId})`}
            initial={{ opacity: shouldReduceMotion ? 1 : 0 }}
            animate={isInView ? { opacity: 1 } : {}}
            transition={{ duration: shouldReduceMotion ? 0 : 0.9, delay: 0.2 }}
          />

          {/* True-scale line */}
          <motion.path
            d={linePath}
            fill="none"
            stroke="#358CFF"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: shouldReduceMotion ? 1 : 0 }}
            animate={isInView ? { pathLength: 1 } : {}}
            transition={{ duration: shouldReduceMotion ? 0 : 1.3, ease: 'easeOut' }}
          />

          {/* Data points & value labels */}
          {coords.map((pt, i) => {
            const labelOffsetY = staggerLabels && i > 0 && i < coords.length - 1
              ? i % 2 === 0
                ? -14
                : -26
              : -14;

            return (
              <g key={pt.label}>
                <motion.circle
                  cx={pt.x}
                  cy={pt.y}
                  r="5.5"
                  fill="#ffffff"
                  stroke="#358CFF"
                  strokeWidth="3"
                  initial={{ scale: shouldReduceMotion ? 1 : 0, opacity: shouldReduceMotion ? 1 : 0 }}
                  animate={isInView ? { scale: 1, opacity: 1 } : {}}
                  transition={{
                    duration: shouldReduceMotion ? 0 : 0.3,
                    delay: shouldReduceMotion ? 0 : 0.15 * i,
                  }}
                />
                <motion.text
                  x={pt.x}
                  y={pt.y + labelOffsetY}
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="12"
                  fontWeight="700"
                  initial={{ opacity: shouldReduceMotion ? 1 : 0 }}
                  animate={isInView ? { opacity: 1 } : {}}
                  transition={{
                    duration: shouldReduceMotion ? 0 : 0.3,
                    delay: shouldReduceMotion ? 0 : 0.15 * i + 0.1,
                  }}
                >
                  {pt.display}
                </motion.text>
                <text
                  x={pt.x}
                  y={padTop + plotH + 22}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="11"
                  fontWeight="500"
                >
                  {pt.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};

const FanPageAutomationPage = () => {
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();
  const nameInputRef = useRef(null);
  const paymentSectionRef = useRef(null);
  const trackedPurchaseRef = useRef(new Set());

  const [isPaymentVisible, setIsPaymentVisible] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    socialLink: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [statusError, setStatusError] = useState('');
  const [paymentStatus, setPaymentStatus] = useState('idle'); // 'idle' | 'saving' | 'paying' | 'paid' | 'failed'
  const [paymentResult, setPaymentResult] = useState(null);

  // Hide mobile sticky bar when payment section is visible
  useEffect(() => {
    const el = paymentSectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsPaymentVisible(entry.isIntersecting),
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleGoToServices = (e) => {
    e.preventDefault();
    navigate('/#services');
    setTimeout(() => {
      const el = document.querySelector('#services');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 120);
  };

  const scrollToPlan = () => {
    const el = paymentSectionRef.current;
    if (el) {
      el.scrollIntoView({ behavior: shouldReduceMotion ? 'auto' : 'smooth', block: 'start' });
    }
    if (window.innerWidth >= 768) {
      setTimeout(() => {
        nameInputRef.current?.focus({ preventScroll: true });
      }, 450);
    }
  };

  const scrollToHowItWorks = () => {
    const el = document.getElementById('how-it-works');
    if (el) {
      el.scrollIntoView({ behavior: shouldReduceMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

  const validateFields = () => {
    const errs = {};
    if (!formData.fullName.trim()) {
      errs.fullName = 'Please enter your full name.';
    }
    if (!formData.email.trim()) {
      errs.email = 'Please enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      errs.email = 'Please enter a valid email address.';
    }
    const digits = formData.phone.replace(/\D/g, '');
    if (!formData.phone.trim()) {
      errs.phone = 'Please enter your WhatsApp phone number.';
    } else if (digits.length < 10) {
      errs.phone = 'Please enter a valid phone number (at least 10 digits).';
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const openRazorpayCheckout = async () => {
    const scriptLoaded = await loadRazorpayScript();
    if (!scriptLoaded) {
      throw new Error('Could not load Razorpay checkout. Please check your connection and try again.');
    }

    const orderRes = await fetch('/api/create-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        productId: 'fan-page-automation',
        currency: 'INR',
        buyerName: formData.fullName.trim(),
        buyerEmail: formData.email.trim(),
        buyerPhone: formData.phone.trim(),
        socialLink: formData.socialLink.trim(),
      }),
    });

    const orderData = await orderRes.json();
    if (!orderRes.ok) {
      throw new Error(orderData.message || 'Failed to create payment order.');
    }

    trackAnalytics('InitiateCheckout', 'begin_checkout', {
      value: 29500,
      currency: 'INR',
      service: 'Fan page automation',
    });

    await new Promise((resolve, reject) => {
      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'Buddy Tezz AI',
        description: 'Fan page automation: 20 pages (First month)',
        image: '/images/logo.png',
        order_id: orderData.orderId,
        prefill: {
          name: formData.fullName.trim(),
          email: formData.email.trim(),
          contact: formData.phone.trim(),
        },
        theme: { color: '#358CFF' },
        modal: {
          ondismiss: () => {
            setPaymentStatus('failed');
            setStatusError('Payment not completed. You can try again.');
            resolve();
          },
        },
        handler: async (response) => {
          try {
            const verifyRes = await fetch('/api/verify-payment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                buyerName: formData.fullName.trim(),
                buyerEmail: formData.email.trim(),
                buyerPhone: formData.phone.trim(),
                socialLink: formData.socialLink.trim(),
                productId: 'fan-page-automation',
              }),
            });

            const verifyData = await verifyRes.json();
            if (!verifyRes.ok) {
              throw new Error(verifyData.message || 'Payment verification failed.');
            }

            if (!trackedPurchaseRef.current.has(response.razorpay_payment_id)) {
              trackedPurchaseRef.current.add(response.razorpay_payment_id);
              trackAnalytics('Purchase', 'purchase', {
                value: 29500,
                currency: 'INR',
                transaction_id: response.razorpay_payment_id,
              });
            }

            setPaymentResult({
              email: formData.email.trim(),
              paymentId: response.razorpay_payment_id,
            });
            setPaymentStatus('paid');
            setStatusError('');
            resolve();
          } catch (err) {
            setPaymentStatus('failed');
            setStatusError('Payment not completed. You can try again.');
            reject(err);
          }
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', () => {
        setPaymentStatus('failed');
        setStatusError('Payment not completed. You can try again.');
        resolve();
      });
      rzp.open();
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (paymentStatus === 'saving' || paymentStatus === 'paying' || paymentStatus === 'paid') {
      return;
    }

    setStatusError('');
    if (!validateFields()) return;

    setPaymentStatus('saving');

    try {
      // Step 1: Save details first with service = "Fan page automation" and status = "payment pending"
      const saveRes = await fetch('/api/submit-form', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.fullName.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          socialLink: formData.socialLink.trim(),
          service: 'Fan page automation',
          status: 'payment pending',
        }),
      });

      const saveData = await saveRes.json().catch(() => ({}));
      if (!saveRes.ok) {
        throw new Error(saveData.message || 'Could not save your details. Please try again.');
      }

      trackAnalytics('Lead', 'generate_lead', {
        service: 'Fan page automation',
      });

      // Step 2: Open Razorpay Checkout on the same page
      setPaymentStatus('paying');
      await openRazorpayCheckout();
    } catch (err) {
      setPaymentStatus('failed');
      setStatusError(err.message || 'Something went wrong. Please try again.');
    }
  };

  const handleRetry = async () => {
    if (paymentStatus === 'saving' || paymentStatus === 'paying') return;
    setStatusError('');
    if (!validateFields()) return;
    setPaymentStatus('paying');
    try {
      await openRazorpayCheckout();
    } catch (err) {
      setPaymentStatus('failed');
      setStatusError('Payment not completed. You can try again.');
    }
  };

  const isBusy = paymentStatus === 'saving' || paymentStatus === 'paying';

  return (
    <div className="min-h-screen bg-[hsl(var(--background))] text-white pb-20 md:pb-0">
      <Helmet>
        <title>Fan Page Automation | Buddy Tezz AI</title>
        <meta
          name="description"
          content="Your clips published twice a day across 10 YouTube and 10 Instagram fan pages with SEO titles, descriptions, tags, and full tracking."
        />
      </Helmet>

      <ServiceHeader />

      {/* Breadcrumb + 5.1 Hero */}
      <section className="pt-28 pb-16 md:pt-36 md:pb-24 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        <div className="max-w-5xl mx-auto">
          <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap items-center gap-2 text-sm text-[hsl(var(--muted-foreground))]">
            <a
              href="/#services"
              onClick={handleGoToServices}
              className="hover:text-white transition-colors"
            >
              Services
            </a>
            <ChevronRight className="w-4 h-4 text-[#358CFF]" />
            <Link to="/services/ai-automation" className="hover:text-white transition-colors">
              AI automation
            </Link>
            <ChevronRight className="w-4 h-4 text-[#358CFF]" />
            <span className="text-white font-medium">Fan page automation</span>
          </nav>

          <motion.div
            initial={shouldReduceMotion ? {} : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center max-w-4xl mx-auto"
          >
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-white mb-6 tracking-tight leading-tight">
              Your clips on 20 fan pages,{' '}
              <span className="text-glow text-[#358CFF]">twice a day, every day</span>
            </h1>
            <p className="text-lg md:text-xl text-[hsl(var(--muted-foreground))] max-w-2xl mx-auto mb-10 leading-relaxed">
              You send the clips. We title, schedule and publish them across 10 YouTube and 10 Instagram pages.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button
                onClick={scrollToPlan}
                className="glow-button text-white font-semibold px-8 py-6 text-lg rounded-xl w-full sm:w-auto"
              >
                Get this plan
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
              <Button
                variant="outline"
                onClick={scrollToHowItWorks}
                className="border-[#358CFF]/40 bg-white/5 hover:bg-white/10 text-white font-semibold px-8 py-6 text-lg rounded-xl w-full sm:w-auto"
              >
                See how it works
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 5.2 How it works */}
      <section id="how-it-works" className="scroll-mt-24 py-16 md:py-20 px-4 sm:px-6 lg:px-8 border-t border-white/5">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-3">How it works</h2>
            <p className="text-[hsl(var(--muted-foreground))] max-w-xl mx-auto">
              Five connected steps from your Drive folder to 20 active fan pages.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-5 relative">
            {HOW_IT_WORKS_STEPS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="relative flex flex-col">
                  <div className="glass-card rounded-2xl p-6 h-full border border-[#358CFF]/25 flex flex-col">
                    <div className="flex items-center justify-between mb-4">
                      <span className="w-8 h-8 rounded-full bg-[#358CFF] text-white font-bold text-sm flex items-center justify-center">
                        {item.step}
                      </span>
                      <Icon className="w-5 h-5 text-[#358CFF]" />
                    </div>
                    <h3 className="text-lg font-bold text-white mb-2">{item.title}</h3>
                    <p className="text-sm text-[hsl(var(--muted-foreground))] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                  {idx < HOW_IT_WORKS_STEPS.length - 1 && (
                    <ChevronRight
                      className="hidden md:block w-5 h-5 text-[#358CFF] absolute -right-4 top-1/2 -translate-y-1/2 z-10"
                      aria-hidden="true"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5.3 What you get */}
      <section className="py-16 md:py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="glass-card border-glow rounded-3xl p-8 md:p-12">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-8 text-center">
              What you get
            </h2>
            <ul className="space-y-4 mb-10">
              {WHAT_YOU_GET.map((item) => (
                <li key={item} className="flex items-start gap-3.5 text-base md:text-lg text-slate-100">
                  <CheckCircle2 className="w-6 h-6 text-[#358CFF] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="text-center">
              <Button
                onClick={scrollToPlan}
                className="glow-button text-white font-semibold px-8 py-6 text-lg rounded-xl w-full sm:w-auto"
              >
                Get this plan
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* 5.4 What you can add */}
      <section className="py-12 md:py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="glass-card rounded-3xl p-8 md:p-10 border border-white/10">
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-2">
              What you can add{' '}
              <span className="text-[#358CFF] text-lg md:text-xl font-medium">
                (quoted separately)
              </span>
            </h2>
            <ul className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
              {ADD_ONS.map((addon) => (
                <li
                  key={addon}
                  className="rounded-2xl bg-white/5 border border-[#358CFF]/25 p-5 text-slate-100 font-medium"
                >
                  {addon}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 5.5 How it helps you */}
      <section className="py-16 md:py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-10 text-center">
            How it helps you
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {BENEFITS.map((benefit) => (
              <div
                key={benefit.title}
                className="glass-card rounded-2xl p-7 border border-[#358CFF]/20"
              >
                <h3 className="text-xl font-bold text-white mb-2.5">{benefit.title}</h3>
                <p className="text-[hsl(var(--muted-foreground))] leading-relaxed">
                  {benefit.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5.6 Projected growth */}
      <section className="py-16 md:py-20 px-4 sm:px-6 lg:px-8 border-t border-white/5">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-10 text-center">
            Projected growth
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            <GrowthLineChart
              title={PROJECTED_GROWTH_CHARTS.views.title}
              points={PROJECTED_GROWTH_CHARTS.views.points}
            />
            <GrowthLineChart
              title={PROJECTED_GROWTH_CHARTS.subscribers.title}
              points={PROJECTED_GROWTH_CHARTS.subscribers.points}
              staggerLabels
            />
          </div>
          <p className="text-sm md:text-base text-slate-300 text-center max-w-3xl mx-auto mb-8 leading-relaxed">
            These graphs are projections, not a guarantee. Actual growth depends on your clips and on how each one performs on YouTube and Instagram.
          </p>
          <div className="text-center">
            <Button
              onClick={scrollToPlan}
              className="glow-button text-white font-semibold px-8 py-6 text-lg rounded-xl w-full sm:w-auto"
            >
              Get this plan
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </div>
        </div>
      </section>

      {/* 5.7 FAQs */}
      <section className="py-16 md:py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-10 text-center">
            FAQs
          </h2>
          <Accordion type="single" collapsible className="space-y-4">
            {FAQS.map((faq, idx) => (
              <AccordionItem
                key={faq.q}
                value={`faq-${idx}`}
                className="glass-card rounded-2xl px-6 border border-[#358CFF]/25"
              >
                <AccordionTrigger className="text-base md:text-lg font-semibold text-white hover:no-underline py-5">
                  {faq.q}
                </AccordionTrigger>
                <AccordionContent className="text-[hsl(var(--muted-foreground))] text-base leading-relaxed pb-5">
                  {faq.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* 5.8 Payment section */}
      <section
        id="get-plan"
        ref={paymentSectionRef}
        className="scroll-mt-24 py-16 md:py-24 px-4 sm:px-6 lg:px-8 border-t border-white/5"
      >
        <div className="max-w-5xl mx-auto">
          <div className="glass-card border-glow rounded-3xl p-7 md:p-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              {/* Left side: Plan summary & price */}
              <div className="lg:col-span-5 space-y-5">
                <h2 className="text-2xl md:text-3xl font-bold text-white">
                  Fan page automation: 20 pages
                </h2>
                <div className="rounded-2xl bg-white/5 border border-[#358CFF]/30 p-5 space-y-3">
                  <p className="text-slate-200 text-base md:text-lg">
                    ₹25,000 a month + 18% GST
                  </p>
                  <div className="h-px bg-white/10" />
                  <p className="text-white font-bold text-lg md:text-xl">
                    Total to pay now:{' '}
                    <span className="text-[#358CFF]">₹29,500</span> for the first month
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs text-[hsl(var(--muted-foreground))]">
                  <Lock className="w-4 h-4 text-[#358CFF] shrink-0" />
                  <span>Secure Razorpay checkout</span>
                </div>
              </div>

              {/* Right side: Form / Payment Status */}
              <div className="lg:col-span-7">
                {paymentStatus === 'paid' && paymentResult ? (
                  <div className="rounded-2xl bg-[#358CFF]/10 border border-[#358CFF] p-6 md:p-8 space-y-4">
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="w-7 h-7 text-[#358CFF] shrink-0" />
                      <h3 className="text-xl font-bold text-white">Payment received</h3>
                    </div>
                    <p className="text-slate-100 leading-relaxed">
                      Payment received. We have sent a confirmation to{' '}
                      <strong className="text-white">{paymentResult.email}</strong>. Check your spam folder if you do not see it. We will contact you to set up your kick-off call.
                    </p>
                    <div className="rounded-xl bg-black/25 border border-white/10 px-4 py-3 text-sm text-slate-200">
                      Payment ID:{' '}
                      <span className="font-mono text-white font-semibold">
                        {paymentResult.paymentId}
                      </span>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                    <div className="space-y-1.5">
                      <Label htmlFor="fpa-full-name" className="text-sm font-medium text-white">
                        Full name <span className="text-[#358CFF]">*</span>
                      </Label>
                      <Input
                        id="fpa-full-name"
                        ref={nameInputRef}
                        type="text"
                        value={formData.fullName}
                        onChange={(e) => {
                          setFormData((p) => ({ ...p, fullName: e.target.value }));
                          if (fieldErrors.fullName) setFieldErrors((p) => ({ ...p, fullName: '' }));
                        }}
                        placeholder="Your full name"
                        disabled={isBusy}
                        className="glass-input text-white placeholder:text-[hsl(var(--muted-foreground))]"
                        required
                      />
                      {fieldErrors.fullName && (
                        <p className="text-sm text-[#93c5fd] flex items-center gap-1.5 mt-1">
                          <AlertCircle className="w-4 h-4 text-[#358CFF] shrink-0" />
                          <span>{fieldErrors.fullName}</span>
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="fpa-email" className="text-sm font-medium text-white">
                        Email <span className="text-[#358CFF]">*</span>
                      </Label>
                      <Input
                        id="fpa-email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => {
                          setFormData((p) => ({ ...p, email: e.target.value }));
                          if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: '' }));
                        }}
                        placeholder="you@example.com"
                        disabled={isBusy}
                        className="glass-input text-white placeholder:text-[hsl(var(--muted-foreground))]"
                        required
                      />
                      {fieldErrors.email && (
                        <p className="text-sm text-[#93c5fd] flex items-center gap-1.5 mt-1">
                          <AlertCircle className="w-4 h-4 text-[#358CFF] shrink-0" />
                          <span>{fieldErrors.email}</span>
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="fpa-phone" className="text-sm font-medium text-white">
                        Phone (WhatsApp) <span className="text-[#358CFF]">*</span>
                      </Label>
                      <Input
                        id="fpa-phone"
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => {
                          setFormData((p) => ({ ...p, phone: e.target.value }));
                          if (fieldErrors.phone) setFieldErrors((p) => ({ ...p, phone: '' }));
                        }}
                        placeholder="+91 98765 43210"
                        disabled={isBusy}
                        className="glass-input text-white placeholder:text-[hsl(var(--muted-foreground))]"
                        required
                      />
                      {fieldErrors.phone && (
                        <p className="text-sm text-[#93c5fd] flex items-center gap-1.5 mt-1">
                          <AlertCircle className="w-4 h-4 text-[#358CFF] shrink-0" />
                          <span>{fieldErrors.phone}</span>
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="fpa-social-link" className="text-sm font-medium text-white">
                        YouTube or Instagram link{' '}
                        <span className="text-[hsl(var(--muted-foreground))] font-normal">
                          (Optional)
                        </span>
                      </Label>
                      <Input
                        id="fpa-social-link"
                        type="url"
                        value={formData.socialLink}
                        onChange={(e) =>
                          setFormData((p) => ({ ...p, socialLink: e.target.value }))
                        }
                        placeholder="https://youtube.com/@yourchannel"
                        disabled={isBusy}
                        className="glass-input text-white placeholder:text-[hsl(var(--muted-foreground))]"
                      />
                    </div>

                    {statusError && (
                      <div
                        role="alert"
                        className="rounded-xl bg-[#358CFF]/10 border border-[#358CFF]/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="flex items-start gap-2.5 text-sm text-white">
                          <AlertCircle className="w-5 h-5 text-[#358CFF] shrink-0 mt-0.5" />
                          <span>{statusError}</span>
                        </div>
                        {paymentStatus === 'failed' && (
                          <Button
                            type="button"
                            onClick={handleRetry}
                            disabled={isBusy}
                            className="glow-button text-white font-semibold px-4 py-2 rounded-lg text-sm shrink-0"
                          >
                            Try again
                          </Button>
                        )}
                      </div>
                    )}

                    <Button
                      type="submit"
                      disabled={isBusy}
                      className="w-full glow-button text-white font-semibold py-6 text-lg rounded-xl mt-2"
                    >
                      {isBusy ? (
                        <>
                          <Loader2 className="mr-2 w-5 h-5 animate-spin" />
                          {paymentStatus === 'saving'
                            ? 'Saving details...'
                            : 'Opening payment...'}
                        </>
                      ) : (
                        <>
                          Continue to payment
                          <ArrowRight className="ml-2 w-5 h-5" />
                        </>
                      )}
                    </Button>
                  </form>
                )}
              </div>
            </div>
          </div>

          <div className="mt-10 text-center">
            <Link
              to="/services/ai-automation"
              className="inline-flex items-center gap-2 text-[#358CFF] hover:text-white font-medium transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to AI automation
            </Link>
          </div>
        </div>
      </section>

      {/* Mobile sticky bottom CTA bar */}
      {!isPaymentVisible && paymentStatus !== 'paid' && (
        <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 glass-card border-t border-[#358CFF]/30 px-4 py-3">
          <Button
            onClick={scrollToPlan}
            className="w-full glow-button text-white font-semibold py-5 text-base rounded-xl"
          >
            Get this plan
            <ArrowRight className="ml-2 w-4 h-4" />
          </Button>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default FanPageAutomationPage;
