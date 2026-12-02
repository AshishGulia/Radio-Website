import React, { useState } from 'react';
import { Mail, Shield, FileText, Info, Send, CheckCircle2, ArrowLeft } from 'lucide-react';
import { AdSlot } from './AdSlot';

interface LegalPagesProps {
  page: 'privacy' | 'terms' | 'about' | 'contact';
  onBack: () => void;
}

export function LegalPages({ page, onBack }: LegalPagesProps) {
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmitContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.trim() || !contactMessage.trim()) return;
    setIsSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-white dark:bg-black text-zinc-900 dark:text-zinc-100 py-10 px-4 sm:px-6 transition-colors">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Navigation Back */}
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-lg border border-zinc-300 dark:border-white/15 bg-zinc-100 dark:bg-white/5 px-3.5 py-2 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:border-[#FF5A1F] hover:text-[#FF5A1F] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Radio Tuner</span>
        </button>

        <AdSlot format="horizontal" slotId="compliance-top-banner" />

        {/* Page Content */}
        {page === 'privacy' && (
          <div className="space-y-6">
            <div className="flex items-center gap-3 border-b border-zinc-200 dark:border-white/10 pb-4">
              <Shield className="w-7 h-7 text-[#FF5A1F]" />
              <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight">Privacy Policy</h1>
            </div>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Last updated: December 2026
            </p>

            <div className="space-y-4 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
              <h2 className="text-lg font-semibold text-zinc-900 dark:text-white pt-2">1. Introduction</h2>
              <p>
                Welcome to Radio Nerve (&quot;radionerve.com&quot;). We respect your privacy and are committed to protecting your personal data. This privacy policy informs you how we handle your personal information when you visit our website and use our global radio tuning and music streaming services.
              </p>

              <h2 className="text-lg font-semibold text-zinc-900 dark:text-white pt-2">2. Information We Collect</h2>
              <p>
                We may collect usage data, browser type, device information, and approximate geographical location via standard web logs and cookies. When you sign in or save favorite stations/playlists, we store your preferences locally in your browser (LocalStorage).
              </p>

              <h2 className="text-lg font-semibold text-zinc-900 dark:text-white pt-2">3. Advertising & Google AdSense</h2>
              <p>
                We partner with third-party advertising networks, including Google AdSense, to serve ads when you visit our website. These companies may use cookies and web beacons (such as the DART cookie) to serve ads based on your prior visits to our website or other websites on the Internet. Google&apos;s use of advertising cookies enables it and its partners to serve ads to our users based on their visit to our sites and/or other sites on the Internet.
              </p>
              <p>
                Users may opt out of personalized advertising by visiting Google&apos;s Ads Settings (<a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer" className="text-[#FF5A1F] underline">https://adssettings.google.com</a>).
              </p>

              <h2 className="text-lg font-semibold text-zinc-900 dark:text-white pt-2">4. Cookies</h2>
              <p>
                Cookies are small files stored on your device that help us remember your listening preferences, volume levels, and authentication state. You can instruct your browser to refuse all cookies or to indicate when a cookie is being sent.
              </p>

              <h2 className="text-lg font-semibold text-zinc-900 dark:text-white pt-2">5. Contact Us</h2>
              <p>
                If you have any questions about this Privacy Policy, please contact us via our Contact page or at support@radionerve.com.
              </p>
            </div>
          </div>
        )}

        {page === 'terms' && (
          <div className="space-y-6">
            <div className="flex items-center gap-3 border-b border-zinc-200 dark:border-white/10 pb-4">
              <FileText className="w-7 h-7 text-[#FF5A1F]" />
              <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight">Terms & Conditions</h1>
            </div>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Last updated: December 2026
            </p>

            <div className="space-y-4 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
              <h2 className="text-lg font-semibold text-zinc-900 dark:text-white pt-2">1. Acceptance of Terms</h2>
              <p>
                By accessing and using Radio Nerve (radionerve.com), you accept and agree to be bound by the terms and provisions of this agreement.
              </p>

              <h2 className="text-lg font-semibold text-zinc-900 dark:text-white pt-2">2. Use of Streaming Services</h2>
              <p>
                Radio Nerve provides access to publicly broadcasted global live radio streams and music charts. Streams are hosted by respective broadcasters and third-party radio networks. We do not claim ownership of streamed audio content.
              </p>

              <h2 className="text-lg font-semibold text-zinc-900 dark:text-white pt-2">3. Intellectual Property</h2>
              <p>
                The trademarks, logos, UI designs, and branding of Radio Nerve are protected. Unauthorized duplication or commercial resale of our proprietary platform layout is prohibited.
              </p>

              <h2 className="text-lg font-semibold text-zinc-900 dark:text-white pt-2">4. Limitation of Liability</h2>
              <p>
                Radio Nerve is provided on an &quot;as is&quot; and &quot;as available&quot; basis without warranties of any kind, whether express or implied. We do not guarantee uninterrupted availability of radio stations or third-party ad networks.
              </p>
            </div>
          </div>
        )}

        {page === 'about' && (
          <div className="space-y-6">
            <div className="flex items-center gap-3 border-b border-zinc-200 dark:border-white/10 pb-4">
              <Info className="w-7 h-7 text-[#FF5A1F]" />
              <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight">About Us</h1>
            </div>

            <div className="space-y-4 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
              <p>
                Radio Nerve (<strong className="text-zinc-900 dark:text-white">radionerve.com</strong>) is an immersive global live radio studio and world music tuner designed for audiophiles, travelers, and sound explorers across continents.
              </p>
              <p>
                Tune into authentic FM broadcasts from Tokyo, London, Mumbai, Rio de Janeiro, and hundreds of cities worldwide. Experience vintage radio hardware emulation, radiating signal waves, real-time track detection, and comprehensive top songs charts with multi-source music curation.
              </p>
              <p>
                Our mission is to bridge cultures through the universal frequency of music and live radio.
              </p>
            </div>
          </div>
        )}

        {page === 'contact' && (
          <div className="space-y-6">
            <div className="flex items-center gap-3 border-b border-zinc-200 dark:border-white/10 pb-4">
              <Mail className="w-7 h-7 text-[#FF5A1F]" />
              <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight">Contact Us</h1>
            </div>

            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Have feedback, station inquiries, or advertising questions? Get in touch with our team.
            </p>

            {isSubmitted ? (
              <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6 text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
                <h3 className="text-lg font-bold text-zinc-900 dark:text-white">Message Received!</h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                  Thank you for reaching out. We will get back to you at {contactEmail} shortly.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setIsSubmitted(false);
                    setContactName('');
                    setContactEmail('');
                    setContactMessage('');
                  }}
                  className="rounded-lg bg-[#FF5A1F] px-4 py-2 text-xs font-semibold text-black hover:bg-[#FF703D] transition-colors cursor-pointer"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitContact} className="space-y-4 max-w-xl">
                <div>
                  <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Jane Doe"
                    className="w-full rounded-xl border border-zinc-300 dark:border-white/15 bg-white dark:bg-[#0A0A0A] px-3.5 py-2.5 text-sm text-zinc-900 dark:text-white focus:border-[#FF5A1F] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="jane@example.com"
                    className="w-full rounded-xl border border-zinc-300 dark:border-white/15 bg-white dark:bg-[#0A0A0A] px-3.5 py-2.5 text-sm text-zinc-900 dark:text-white focus:border-[#FF5A1F] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                    Message
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={contactMessage}
                    onChange={(e) => setContactMessage(e.target.value)}
                    placeholder="How can we help you?"
                    className="w-full rounded-xl border border-zinc-300 dark:border-white/15 bg-white dark:bg-[#0A0A0A] px-3.5 py-2.5 text-sm text-zinc-900 dark:text-white focus:border-[#FF5A1F] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#FF5A1F] px-5 py-2.5 text-xs font-semibold text-black hover:bg-[#FF703D] transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>Send Message</span>
                </button>
              </form>
            )}

            <div className="pt-4 border-t border-zinc-200 dark:border-white/10 text-xs text-zinc-500">
              Direct email: <a href="mailto:support@radionerve.com" className="text-[#FF5A1F] underline">support@radionerve.com</a>
            </div>
          </div>
        )}

        <AdSlot format="horizontal" slotId="compliance-bottom-banner" />
      </div>
    </div>
  );
}
