import { useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { RESTAURANT_INFO } from '../data/restaurantData';
import { buildWhatsAppOrderUrl, validateContactForm } from '../utils/restaurantLogic';
import { submitContactInquiry } from '../services/firestoreService';

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitted(false);

    const validationError = validateContactForm({ name, email, message });
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    setSubmitting(true);
    try {
      await submitContactInquiry({ name, email, message });
      setSubmitted(true);
      setName('');
      setEmail('');
      setMessage('');
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Unable to send your message right now. Please call us directly.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-5 md:px-8 py-14 md:py-20">
      <div className="max-w-2xl mb-12">
        <p className="text-xs font-medium tracking-wider text-[#9A5A12] mb-2">Find Us</p>
        <h1 className="font-serif text-4xl md:text-6xl font-semibold text-[#1C1410] mb-4">
          Contact & Location
        </h1>
        <p className="text-sm md:text-base text-[#615246] leading-relaxed">
          Reach out for private dining, catering inquiries, or feedback — or visit us on Pali Hill in Bandra West.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Left: Details & Contact Form */}
        <div className="lg:col-span-6 space-y-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pb-8 border-b border-[#E5DBCB]">
            <div>
              <p className="flex items-center gap-2 text-xs font-medium text-[#9A5A12] mb-2">
                <MapPin className="w-3.5 h-3.5" /> Address
              </p>
              <p className="text-sm text-[#1C1410] leading-relaxed">{RESTAURANT_INFO.address}</p>
            </div>
            <div>
              <p className="flex items-center gap-2 text-xs font-medium text-[#9A5A12] mb-2">
                <Phone className="w-3.5 h-3.5" /> Phone & WhatsApp
              </p>
              <p className="text-sm font-mono tabular-nums text-[#1C1410]">
                <a href={RESTAURANT_INFO.phoneHref} className="hover:text-[#9A5A12] transition-colors">
                  {RESTAURANT_INFO.phone}
                </a>
              </p>
              <p className="text-xs text-[#615246] mt-1">
                <a
                  href={buildWhatsAppOrderUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-[#1C1410]"
                >
                  Order via WhatsApp
                </a>
              </p>
            </div>
            <div>
              <p className="flex items-center gap-2 text-xs font-medium text-[#9A5A12] mb-2">
                <Clock className="w-3.5 h-3.5" /> Opening Hours
              </p>
              <div className="text-xs text-[#231A14] space-y-1">
                {RESTAURANT_INFO.hoursDetail.map((row) => (
                  <p key={row.days}>
                    <span className="font-medium">{row.days}:</span> {row.lunch}
                    {row.dinner ? `, ${row.dinner}` : ''}
                  </p>
                ))}
              </div>
            </div>
            <div>
              <p className="flex items-center gap-2 text-xs font-medium text-[#9A5A12] mb-2">
                <Mail className="w-3.5 h-3.5" /> Email
              </p>
              <p className="text-sm text-[#1C1410] break-all">{RESTAURANT_INFO.email}</p>
            </div>
          </div>

          {/* Contact Form (Name, Email, Message with validation) */}
          <form name="contactForm" onSubmit={handleSubmit} noValidate className="space-y-5">
            <h2 className="font-serif text-3xl font-semibold text-[#1C1410]">Send a Message</h2>

            {errorMsg && (
              <div
                role="alert"
                className="border border-[#9B2226]/35 bg-[#9B2226]/5 text-[#7A1B1E] px-4 py-3 text-sm font-medium"
              >
                {errorMsg}
              </div>
            )}

            {submitted && (
              <div
                role="status"
                className="border border-[#1E6B3A]/35 bg-[#1E6B3A]/5 text-[#17542D] px-4 py-3 text-sm flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Thank you — your message has been received. Our team will respond shortly.</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="contact-name" className="block text-xs font-medium text-[#1C1410] mb-1.5">
                  Name *
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full px-3.5 py-2.5 bg-white border border-[#E5DBCB] text-sm text-[#1C1410] focus:border-[#9A5A12]"
                />
              </div>

              <div>
                <label htmlFor="contact-email" className="block text-xs font-medium text-[#1C1410] mb-1.5">
                  Email *
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full px-3.5 py-2.5 bg-white border border-[#E5DBCB] text-sm text-[#1C1410] focus:border-[#9A5A12]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="contact-message" className="block text-xs font-medium text-[#1C1410] mb-1.5">
                Message
              </label>
              <textarea
                id="contact-message"
                name="message"
                rows={4}
                maxLength={1000}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Enter message"
                className="w-full px-3.5 py-2.5 bg-white border border-[#E5DBCB] text-sm text-[#1C1410] focus:border-[#9A5A12]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-3 bg-[#1C1410] text-[#FAF7F2] text-sm font-medium hover:bg-[#9A5A12] disabled:opacity-50 transition-colors cursor-pointer"
            >
              {submitting ? 'Sending...' : 'Send'}
            </button>
          </form>
        </div>

        {/* Right: Map Embed */}
        <div className="lg:col-span-6">
          <div className="border border-[#E5DBCB] bg-[#F2ECE1] overflow-hidden">
            <iframe
              title="Map showing Shahi Pakwaan on Pali Hill Road, Bandra West, Mumbai"
              src="https://www.openstreetmap.org/export/embed.html?bbox=72.8173%2C19.0547%2C72.8373%2C19.0667&layer=mapnik&marker=19.0607%2C72.8273"
              className="w-full h-[420px] md:h-[520px] border-0"
              loading="lazy"
            />
          </div>
          <p className="text-xs text-[#615246] mt-3">
            Located near Pali Market, Bandra West, Mumbai. Valet parking available from 7:00 PM nightly.
          </p>
        </div>
      </div>
    </section>
  );
}
