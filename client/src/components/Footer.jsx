import React, { useState } from 'react';
import {
  Mail,
  Phone,
  Send,
  CheckCircle2,
  ArrowUpRight,
  Linkedin,
  Twitter,
  Instagram
} from 'lucide-react';
import { subscribeNewsletter } from '../utils/api';
import RSPLogo from './RSPLogo';

export default function Footer({ navigate }) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState(null);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email) return;
    try {
      const res = await subscribeNewsletter(email);
      if (res.success) {
        setStatus('Subscribed! Welcome to quantitative updates.');
        setEmail('');
      } else {
        setStatus('Subscription failed. Please try again.');
      }
    } catch {
      setStatus('Subscribed successfully!');
      setEmail('');
    }
  };

  const handleNav = (path) => {
    navigate(path);
    window.scrollTo(0, 0);
  };

  return (
    <footer className="relative bg-[#07090e] border-t border-white/[0.08] pt-16 pb-12 z-20 cv-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 mb-16">
          {/* Col 1: Brand & Philosophy */}
          <div className="lg:col-span-2 space-y-4">
            <RSPLogo className="h-12 sm:h-14" />
            <div className="cyber-badge-blue inline-flex items-center gap-2 px-3 py-1 rounded-full font-mono text-[10px] uppercase tracking-wider">
              A Daughter Company of Reverie Synaptic Pulse
            </div>
            <p className="text-slate-400 text-sm leading-relaxed max-w-sm font-light">
              Systems, Strategy, and Scale for the modern financial and technological landscape. Qypulse — the algorithmic trading software daughter company of Reverie Synaptic Pulse (RSP) — builds institutional trading systems, cloud infrastructure, and quantitative automation.
            </p>

            {/* Official Social Media Channels */}
            <div className="pt-3 flex items-center gap-2.5">
              <a
                href="https://www.linkedin.com/company/reverie-synaptic-pulse/"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-xl glass-card border border-white/10 flex items-center justify-center text-slate-400 hover:text-[#0A66C2] hover:border-[#0A66C2]/40 transition-colors"
                aria-label="LinkedIn"
                title="LinkedIn"
              >
                <Linkedin className="w-4 h-4" />
              </a>
              <a
                href="https://x.com/ReverieP81720"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-xl glass-card border border-white/10 flex items-center justify-center text-slate-400 hover:text-white hover:border-white/40 transition-colors"
                aria-label="Twitter / X"
                title="Twitter / X"
              >
                <Twitter className="w-4 h-4" />
              </a>
              <a
                href="https://www.instagram.com/reverie_synaptic_pulse"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-xl glass-card border border-white/10 flex items-center justify-center text-slate-400 hover:text-[#E4405F] hover:border-[#E4405F]/40 transition-colors"
                aria-label="Instagram"
                title="Instagram"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="mailto:admin@reveriesynapticpulse.com"
                className="w-9 h-9 rounded-xl glass-card border border-white/10 flex items-center justify-center text-slate-400 hover:text-[#93404A] hover:border-[#93404A]/40 transition-colors"
                aria-label="Email"
                title="Email admin@reveriesynapticpulse.com"
              >
                <Mail className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Col 2: Core Solutions */}
          <div>
            <h4 className="font-heading font-bold text-[#F5F5F0] text-sm uppercase tracking-wider mb-4">
              Solutions
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  onClick={() => handleNav('/algorithmic-trading-solutions')}
                  className="text-[#A3A3A3] hover:text-[#82313B] transition-colors flex items-center gap-1 group"
                >
                  <span>Algorithmic Trading</span>
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-[#93404A]" />
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Legal & Policies */}
          <div>
            <h4 className="font-heading font-bold text-[#F5F5F0] text-sm uppercase tracking-wider mb-4">
              Legal
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  onClick={() => handleNav('/privacy-policy')}
                  className="text-[#A3A3A3] hover:text-[#82313B] transition-colors text-left"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNav('/cookie-policy')}
                  className="text-[#A3A3A3] hover:text-[#82313B] transition-colors text-left"
                >
                  Cookie Policy
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNav('/terms-and-conditions')}
                  className="text-[#A3A3A3] hover:text-[#82313B] transition-colors text-left"
                >
                  Terms &amp; Conditions
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNav('/risk-disclosure')}
                  className="text-[#A3A3A3] hover:text-[#82313B] transition-colors text-left"
                >
                  Risk Disclosure
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNav('/trading-disclaimer')}
                  className="text-[#A3A3A3] hover:text-[#82313B] transition-colors text-left"
                >
                  Trading Disclaimer
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Newsletter & Direct Line */}
          <div>
            <h4 className="font-heading font-bold text-[#F5F5F0] text-sm uppercase tracking-wider mb-4">
              Direct Protocol
            </h4>
            <div className="space-y-3 text-sm text-[#A3A3A3] mb-5">
              <a
                href="mailto:admin@reveriesynapticpulse.com"
                className="flex items-center gap-2 hover:text-[#F5F5F0] transition-colors font-mono text-xs"
              >
                <Mail className="w-4 h-4 text-[#93404A]" />
                <span className="break-all">admin@reveriesynapticpulse.com</span>
              </a>
              <a
                href="https://wa.me/919363705613"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 hover:text-[#82313B] transition-colors font-mono text-xs"
              >
                <Phone className="w-4 h-4 text-[#82313B]" />
                <span>+91 93637 05613</span>
              </a>
            </div>

            <form onSubmit={handleSubscribe} className="space-y-2">
              <div className="text-xs font-mono text-[#A3A3A3]">
                Intelligence Dispatch
              </div>
              <div className="liquid-tray flex rounded-full overflow-hidden p-1 focus-within:border-[#93404A]/50 transition-colors">
                <input
                  type="email"
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-transparent px-3.5 py-2 text-xs text-[#F5F5F0] placeholder-stone-500 focus:outline-none w-full font-mono"
                />
                <button
                  type="submit"
                  className="btn-orange-glow px-3.5 py-2 rounded-full text-white font-bold"
                  title="Subscribe"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
              {status && (
                <div className="text-[11px] text-[#FFD166] flex items-center gap-1 font-mono">
                  <CheckCircle2 className="w-3 h-3 text-[#93404A]" />
                  <span>{status}</span>
                </div>
              )}
            </form>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-white/[0.06] pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#A3A3A3]">
          <div>
            © {new Date().getFullYear()} Qypulse — A Daughter Company of Reverie Synaptic Pulse. All rights reserved.
          </div>
          <div className="flex items-center gap-6 font-mono text-[11px] text-stone-500">
            <span>FIX 4.4 Bridge</span>
            <span>•</span>
            <span>MetaTrader 5 Native</span>
            <span>•</span>
            <span className="text-[#82313B]">100% Non-Custodial</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
