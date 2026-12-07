import React, { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Mail,
  MapPin,
  Send,
} from "lucide-react";
import { SectionReveal } from "../components/MotionPrimitives";
import { extractErrorMessage, portfolioApi } from "../services/api";
import type { Profile } from "../types/portfolio";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const ContactSection: React.FC<{ profile: Profile | null }> = ({
  profile,
}) => {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const validateForm = (): string | null => {
    if (fullName.trim().length < 2) {
      return "Please enter your full name (at least 2 characters).";
    }
    if (!EMAIL_REGEX.test(email.trim())) {
      return "Please enter a valid email address.";
    }
    if (subject.trim().length < 3) {
      return "Please enter a subject (at least 3 characters).";
    }
    if (message.trim().length < 10) {
      return "Please enter a message of at least 10 characters.";
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg(null);
    setErrorMsg(null);

    const validationError = validateForm();
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    setSubmitting(true);
    try {
      const res = await portfolioApi.submitContact({
        full_name: fullName.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
      });
      setSuccessMsg(res.message);
      setFullName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch (err) {
      setErrorMsg(
        extractErrorMessage(
          err,
          "Could not send your message. Please verify your details and try again."
        )
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="w-full bg-[#EEF5FF]/75 transition-colors duration-300 dark:bg-transparent"
    >
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
      <SectionReveal>
        <div className="flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-widest text-[#7047EB] dark:text-cyan-400">
          <Mail className="h-3.5 w-3.5" />
          07 / Contact
        </div>
        <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#17152B] dark:text-white sm:text-4xl">
          Get in Touch
        </h2>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <div className="mono-surface aurora-gradient-border flex flex-col justify-between rounded-2xl p-6 sm:p-8 lg:col-span-5">
            <div>
              <h3 className="font-display text-xl font-semibold text-[#17152B] dark:text-white">
                Direct Contact
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#475569] dark:text-slate-300">
                Interested in collaborating on RAG systems, Document AI,
                Artificial Intelligence, or Backend Engineering? Feel free to
                contact me through email or send a message using the contact
                form.
              </p>

              <div className="mt-8 space-y-5">
                <div className="flex items-center gap-3.5 text-sm">
                  <span className="rounded-lg border border-[#7047EB]/25 bg-[#7047EB]/10 p-2.5 text-[#7047EB] dark:border-purple-500/30 dark:bg-purple-500/10 dark:text-purple-400">
                    <Mail className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="text-xs text-[#475569] dark:text-slate-400">
                      Email
                    </div>
                    <a
                      href={`mailto:${profile?.email || "gunjannandeshwar2005@gmail.com"}`}
                      className="break-all font-medium text-[#17152B] hover:text-[#7047EB] dark:text-white dark:hover:text-cyan-300"
                    >
                      {profile?.email || "gunjannandeshwar2005@gmail.com"}
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-3.5 text-sm">
                  <span className="rounded-lg border border-[#06B6D4]/25 bg-[#06B6D4]/10 p-2.5 text-[#06B6D4] dark:border-cyan-500/30 dark:bg-cyan-500/10 dark:text-cyan-400">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="text-xs text-[#475569] dark:text-slate-400">
                      Location
                    </div>
                    <div className="font-medium text-[#17152B] dark:text-white">
                      {profile?.location || "Nagpur, Maharashtra, India"}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 rounded-xl border border-[#7047EB]/15 bg-[#F8F9FF] p-4 text-xs text-[#475569] dark:border-purple-500/20 dark:bg-[#080d22]/80 dark:text-slate-300">
              All messages are validated and protected against spam
              submissions.
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="mono-surface aurora-gradient-border rounded-2xl p-6 sm:p-8 lg:col-span-7"
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="contact-name"
                  className="block font-mono text-xs font-medium uppercase tracking-wider text-[#475569] dark:text-slate-300"
                >
                  Full Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className="mt-2 w-full rounded-xl border border-[#7047EB]/20 bg-[#F8F9FF] px-4 py-3 text-sm text-[#17152B] placeholder-slate-400 outline-none transition focus:border-[#7047EB] focus:bg-white focus:ring-2 focus:ring-[#7047EB]/15 dark:border-purple-500/25 dark:bg-[#060a1c]/90 dark:text-white dark:placeholder-slate-500 dark:focus:border-cyan-400 dark:focus:bg-[#060a1c]/90 dark:focus:ring-cyan-400/20"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="block font-mono text-xs font-medium uppercase tracking-wider text-[#475569] dark:text-slate-300"
                >
                  Email Address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="mt-2 w-full rounded-xl border border-[#7047EB]/20 bg-[#F8F9FF] px-4 py-3 text-sm text-[#17152B] placeholder-slate-400 outline-none transition focus:border-[#7047EB] focus:bg-white focus:ring-2 focus:ring-[#7047EB]/15 dark:border-purple-500/25 dark:bg-[#060a1c]/90 dark:text-white dark:placeholder-slate-500 dark:focus:border-cyan-400 dark:focus:bg-[#060a1c]/90 dark:focus:ring-cyan-400/20"
                />
              </div>
            </div>

            <div className="mt-5">
              <label
                htmlFor="contact-subject"
                className="block font-mono text-xs font-medium uppercase tracking-wider text-[#475569] dark:text-slate-300"
              >
                Subject
              </label>
              <input
                id="contact-subject"
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="AI Engineer Opportunity / Project Collaboration"
                className="mt-2 w-full rounded-xl border border-[#7047EB]/20 bg-[#F8F9FF] px-4 py-3 text-sm text-[#17152B] placeholder-slate-400 outline-none transition focus:border-[#7047EB] focus:bg-white focus:ring-2 focus:ring-[#7047EB]/15 dark:border-purple-500/25 dark:bg-[#060a1c]/90 dark:text-white dark:placeholder-slate-500 dark:focus:border-cyan-400 dark:focus:bg-[#060a1c]/90 dark:focus:ring-cyan-400/20"
              />
            </div>

            <div className="mt-5">
              <label
                htmlFor="contact-message"
                className="block font-mono text-xs font-medium uppercase tracking-wider text-[#475569] dark:text-slate-300"
              >
                Message
              </label>
              <textarea
                id="contact-message"
                rows={5}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share details about your role, project, or inquiry..."
                className="mt-2 w-full rounded-xl border border-[#7047EB]/20 bg-[#F8F9FF] px-4 py-3 text-sm text-[#17152B] placeholder-slate-400 outline-none transition focus:border-[#7047EB] focus:bg-white focus:ring-2 focus:ring-[#7047EB]/15 dark:border-purple-500/25 dark:bg-[#060a1c]/90 dark:text-white dark:placeholder-slate-500 dark:focus:border-cyan-400 dark:focus:bg-[#060a1c]/90 dark:focus:ring-cyan-400/20"
              />
            </div>

            {successMsg && (
              <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#06B6D4]/40 bg-[#06B6D4]/10 px-4 py-3 text-sm font-medium text-[#17152B] dark:border-cyan-500/40 dark:bg-cyan-500/10 dark:text-cyan-200">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#06B6D4] dark:text-cyan-400" />
                <span>{successMsg}</span>
              </div>
            )}

            {errorMsg && (
              <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800 dark:border-pink-500/40 dark:bg-pink-500/10 dark:text-pink-200">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-pink-500" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#7047EB] via-[#3478F6] to-[#06B6D4] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#7047EB]/25 transition duration-300 hover:scale-[1.01] hover:shadow-[#3478F6]/35 disabled:opacity-60 dark:from-purple-600 dark:via-blue-600 dark:to-cyan-500 sm:w-auto"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Sending Message...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Send Message
                </>
              )}
            </button>
          </form>
        </div>
      </SectionReveal>
      </div>
    </section>
  );
};
