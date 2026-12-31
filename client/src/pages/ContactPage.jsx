import React, { useState } from 'react';
import {
  Terminal,
  Mail,
  Phone,
  Send,
  CheckCircle2,
  ShieldCheck,
  AlertCircle,
  Loader2,
  ArrowRight,
  Linkedin,
  Twitter,
  Instagram,
  Github
} from 'lucide-react';
import { submitContact } from '../utils/api';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    service: '',
    budget: '',
    message: ''
  });
  const [customBudget, setCustomBudget] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [response, setResponse] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setResponse(null);

    try {
      const submissionData = {
        ...formData,
        budget: formData.budget === 'Custom' ? (customBudget ? `Custom: ${customBudget}` : 'Custom Budget') : formData.budget
      };
      const res = await submitContact(submissionData);
      if (res.success) {
        setResponse({
          type: 'success',
          message: res.message,
          id: res.inquiryId
        });
        setFormData({
          name: '',
          email: '',
          phone: '',
          company: '',
          service: '',
          budget: '',
          message: ''
        });
        setCustomBudget('');
      } else {
        setResponse({
          type: 'error',
          message: res.error || 'Transmission could not be established.'
        });
      }
    } catch (err) {
      setResponse({
        type: 'error',
        message: 'Could not connect to Qypulse infrastructure node. Try direct WhatsApp or Email.'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative pt-4 pb-16 sm:pt-24 sm:pb-24 bg-[#07090e] text-[#F5F5F0]">
      {/* Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-10 sm:pt-12 sm:pb-16 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-16">
          <div className="cyber-badge inline-block mb-4">
            HANDSHAKE PROTOCOL // 4-HOUR RESPONSE SLA
          </div>
          <h1 className="font-heading text-[2rem] min-[360px]:text-4xl sm:text-6xl font-black text-[#F5F5F0] tracking-tight leading-[1.1]">
            Get in <span className="text-gradient-orange">Touch</span>
          </h1>
          <p className="mt-4 sm:mt-6 text-base sm:text-lg text-[#A3A3A3] leading-relaxed font-light">
            Tell us what you’re building or fixing so we can review your project requirements.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-12 items-start">
          {/* Left Column: Institutional Desk Profile & Contact Info */}
          <div className="lg:col-span-5 space-y-5 sm:space-y-6">
            {/* Quantitative Desk Brief */}
            <div className="liquid-panel p-4 sm:p-6 rounded-2xl border border-[#93404A]/30 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-[#93404A]/15 border border-[#93404A]/35 flex items-center justify-center text-[#82313B]">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-heading text-sm font-bold text-[#F5F5F0]">
                      Qypulse Quant Desk
                    </div>
                    <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                      Institutional Strategy Intake
                    </div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold px-2.5 py-1 rounded-full bg-emerald-500/12 text-emerald-400 border border-emerald-400/30">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 live-dot-subtle" />
                  DESK ONLINE
                </span>
              </div>

              <div className="space-y-2.5 font-mono text-xs">
                <div className="flex items-center justify-between py-1.5 border-b border-white/[0.05]">
                  <span className="text-slate-400">Custody Model</span>
                  <span className="text-[#82313B] font-semibold">100% Non-Custodial</span>
                </div>
                <div className="flex items-center justify-between py-1.5 border-b border-white/[0.05]">
                  <span className="text-slate-400">Execution Bridges</span>
                  <span className="text-[#F5F5F0]">MT4 / MT5 · FIX 4.4</span>
                </div>
                <div className="flex items-center justify-between py-1.5">
                  <span className="text-slate-400">Security &amp; Confidentiality</span>
                  <span className="text-[#FFD166]">TLS 1.3 · Mutual NDA</span>
                </div>
              </div>
            </div>

            {/* Direct Connect Details */}
            <div className="glass-card p-5 sm:p-8 border border-white/10 space-y-5 sm:space-y-6">
              <h3 className="font-heading text-xl font-bold text-[#F5F5F0]">
                Ready to Scale?
              </h3>
              <p className="text-[#A3A3A3] text-xs leading-relaxed font-light">
                Whether you need algorithmic trading software, robust tech infrastructure, or a dominant digital presence, Qypulse — the daughter company of Reverie Synaptic Pulse (RSP) — is your strategic partner.
              </p>

              <div className="space-y-4 text-xs font-mono text-[#F5F5F0] pt-2">
                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#93404A] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[#A3A3A3] text-[10px] uppercase">Official Email</div>
                    <a
                      href="mailto:admin@reveriesynapticpulse.com"
                      className="text-[#F5F5F0] hover:text-[#82313B] transition-colors inline-flex items-center min-h-[40px] sm:min-h-0 text-[11px] min-[360px]:text-xs break-all sm:break-normal"
                    >
                      admin@reveriesynapticpulse.com
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#82313B] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[#A3A3A3] text-[10px] uppercase">Direct WhatsApp</div>
                    <a
                      href="https://wa.me/919363705613"
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#F5F5F0] hover:text-[#FFD166] transition-colors inline-flex items-center min-h-[40px] sm:min-h-0"
                    >
                      +91 93637 05613
                    </a>
                  </div>
                </div>
              </div>

              {/* Official Social Network Transmission Nodes */}
              <div className="pt-4 border-t border-white/10">
                <div className="text-[10px] font-mono text-slate-400 uppercase tracking-widest mb-3">
                  Official Channels & Protocols
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                  <a
                    href="https://www.linkedin.com/company/reverie-synaptic-pulse/"
                    target="_blank"
                    rel="noreferrer"
                    className="p-2.5 min-h-[44px] rounded-xl glass-card border border-white/10 hover:border-[#0A66C2]/40 text-slate-300 hover:text-white flex items-center gap-2 transition-all group"
                  >
                    <Linkedin className="w-4 h-4 text-[#0A66C2] shrink-0" />
                    <span>LinkedIn</span>
                  </a>
                  <a
                    href="https://x.com/ReverieP81720"
                    target="_blank"
                    rel="noreferrer"
                    className="p-2.5 min-h-[44px] rounded-xl glass-card border border-white/10 hover:border-white/40 text-slate-300 hover:text-white flex items-center gap-2 transition-all group"
                  >
                    <Twitter className="w-4 h-4 text-white shrink-0" />
                    <span>X (Twitter)</span>
                  </a>
                  <a
                    href="https://www.instagram.com/reverie_synaptic_pulse"
                    target="_blank"
                    rel="noreferrer"
                    className="p-2.5 min-h-[44px] rounded-xl glass-card border border-white/10 hover:border-[#E4405F]/40 text-slate-300 hover:text-white flex items-center gap-2 transition-all group"
                  >
                    <Instagram className="w-4 h-4 text-[#E4405F] shrink-0" />
                    <span>Instagram</span>
                  </a>
                  <a
                    href="https://github.com/asj07"
                    target="_blank"
                    rel="noreferrer"
                    className="p-2.5 min-h-[44px] rounded-xl glass-card border border-white/10 hover:border-[#93404A]/40 text-slate-300 hover:text-white flex items-center gap-2 transition-all group"
                  >
                    <Github className="w-4 h-4 text-[#93404A] shrink-0" />
                    <span>GitHub</span>
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Handshake Protocol Form */}
          <div className="lg:col-span-7">
            <div className="glass-card p-4 min-[380px]:p-6 sm:p-10 border border-[#93404A]/30">
              <div className="text-xs font-mono tracking-widest text-[#82313B] uppercase mb-2">
                TRANSMISSION FORM
              </div>
              <h3 className="font-heading text-2xl font-bold text-[#F5F5F0] mb-6">
                Tell Us What You Want to Build
              </h3>

              {response && (
                <div
                  className={`p-4 rounded-xl mb-6 font-mono text-xs flex items-start gap-3 ${
                    response.type === 'success'
                      ? 'bg-[#93404A]/15 border border-[#93404A]/30 text-[#82313B]'
                      : 'bg-red-500/10 border border-red-500/30 text-red-300'
                  }`}
                >
                  {response.type === 'success' ? (
                    <CheckCircle2 className="w-5 h-5 text-[#93404A] shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div className="font-bold">{response.message}</div>
                    {response.id && (
                      <div className="text-[11px] text-[#A3A3A3] mt-1">
                        Inquiry Reference Code: {response.id}
                      </div>
                    )}
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="name" className="block text-xs font-mono text-[#A3A3A3] mb-1.5">
                      Your Name *
                    </label>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full min-h-[46px] bg-[#050505] border border-white/10 rounded-lg px-4 py-3 text-base sm:text-sm text-[#F5F5F0] focus:outline-none focus:border-[#93404A]"
                    />
                  </div>

                  <div>
                    <label htmlFor="email" className="block text-xs font-mono text-[#A3A3A3] mb-1.5">
                      Email Address *
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full min-h-[46px] bg-[#050505] border border-white/10 rounded-lg px-4 py-3 text-base sm:text-sm text-[#F5F5F0] focus:outline-none focus:border-[#93404A]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="phone" className="block text-xs font-mono text-[#A3A3A3] mb-1.5">
                      Mobile / WhatsApp
                    </label>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full min-h-[46px] bg-[#050505] border border-white/10 rounded-lg px-4 py-3 text-base sm:text-sm text-[#F5F5F0] focus:outline-none focus:border-[#93404A]"
                    />
                  </div>

                  <div>
                    <label htmlFor="company" className="block text-xs font-mono text-[#A3A3A3] mb-1.5">
                      Company / Organization
                    </label>
                    <input
                      id="company"
                      name="company"
                      type="text"
                      value={formData.company}
                      onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                      className="w-full min-h-[46px] bg-[#050505] border border-white/10 rounded-lg px-4 py-3 text-base sm:text-sm text-[#F5F5F0] focus:outline-none focus:border-[#93404A]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="service" className="block text-xs font-mono text-[#A3A3A3] mb-1.5">
                      Service Interest
                    </label>
                    <select
                      id="service"
                      name="service"
                      value={formData.service}
                      onChange={(e) => setFormData({ ...formData, service: e.target.value })}
                      className="w-full min-h-[46px] bg-[#050505] border border-white/10 rounded-lg px-4 py-3 text-base sm:text-xs font-mono text-[#F5F5F0] focus:outline-none focus:border-[#93404A]"
                    >
                      <option value="">Select a service...</option>
                      <option value="Algorithmic Trading EA & Systems">Algorithmic Trading (MT5 EA)</option>
                      <option value="General Strategic Consultation">General Strategic Consultation</option>
                    </select>
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-1.5">
                      <label htmlFor="budget" className="block text-xs font-mono text-[#A3A3A3]">
                        Estimated Project Budget
                      </label>
                      {formData.budget === 'Custom' && (
                        <span className="text-[10px] font-mono text-[#82313B] uppercase tracking-wider">
                          Custom Value Mode
                        </span>
                      )}
                    </div>
                    <select
                      id="budget"
                      name="budget"
                      value={formData.budget}
                      onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                      className="w-full min-h-[46px] bg-[#050505] border border-white/10 rounded-lg px-4 py-3 text-base sm:text-xs font-mono text-[#F5F5F0] focus:outline-none focus:border-[#93404A]"
                    >
                      <option value="">Select estimated budget...</option>
                      <option value="₹50k - ₹2L">₹50,000 - ₹2 Lakhs ($600 - $2,500)</option>
                      <option value="₹2L - ₹6L">₹2 Lakhs - ₹6 Lakhs ($2,500 - $7,500)</option>
                      <option value="₹6L - ₹20L">₹6 Lakhs - ₹20 Lakhs ($7,500 - $25,000)</option>
                      <option value="₹20L+">₹20 Lakhs+ / Enterprise ($25k+)</option>
                      <option value="Custom">Custom Budget Amount...</option>
                    </select>

                    {formData.budget === 'Custom' && (
                      <div className="mt-2.5">
                        <label htmlFor="customBudget" className="sr-only">
                          Custom Budget Amount
                        </label>
                        <input
                          id="customBudget"
                          name="customBudget"
                          aria-label="Custom Budget Amount"
                          type="text"
                          required
                          placeholder="e.g. $12,000 or ₹10 Lakhs"
                          value={customBudget}
                          onChange={(e) => setCustomBudget(e.target.value)}
                          className="w-full min-h-[46px] bg-[#050505] border border-[#93404A]/50 rounded-lg px-4 py-2.5 text-base sm:text-xs font-mono text-[#F5F5F0] focus:outline-none focus:border-[#93404A]"
                        />
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="message" className="block text-xs font-mono text-[#A3A3A3] mb-1.5">
                    Project Scope / Details *
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    required
                    rows={4}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full bg-[#050505] border border-white/10 rounded-lg px-4 py-3 text-base sm:text-sm text-[#F5F5F0] focus:outline-none focus:border-[#93404A]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-orange-glow w-full min-h-[48px] px-4 sm:px-6 py-3.5 sm:py-4 rounded-xl text-white font-mono text-[11px] sm:text-xs uppercase tracking-wide sm:tracking-wider font-bold flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-white" />
                      <span>Transmitting via Handshake Protocol...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 text-white" />
                      <span>Transmit Project Transmission</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
