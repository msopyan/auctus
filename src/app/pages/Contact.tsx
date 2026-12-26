import mascotBoxes from "../../assets/trail-mascot-5.png";
import { useState, type FormEvent } from "react";
import { useSeo } from "../hooks/useSeo";
import { submitContact } from "../services/cms";
import { Alt, Btn, PageHeader, gradient, sans, display } from "../ui";

export default function Contact() {
  useSeo({
    title: "Contact",
    description:
      "Tell us where your customers shop and what you want to grow. Get in touch with the Auctus team in Jakarta.",
    path: "/contact",
  });
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const field = `w-full border-b-2 border-[#000509] bg-transparent py-5 text-xl font-medium outline-none transition-colors placeholder:text-[#000509]/60 focus:border-[#FF4C00] ${sans}`;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (loading) return;

    const form = e.currentTarget;
    const formData = new FormData(form);

    // Silently ignore submissions caught by the honeypot field.
    if (String(formData.get("website") || "").trim() !== "") {
      setSent(true);
      return;
    }

    setLoading(true);
    setError("");

    try {
      await submitContact({
        name: String(formData.get("name") || "").trim(),
        brand: String(formData.get("brand") || "").trim(),
        email: String(formData.get("email") || "").trim(),
        message: String(formData.get("message") || "").trim(),
        consent: true,
      });

      setSent(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Contact"
        intro="Tell us where your customers shop and what you want to grow. We will take it from there."
        bg={`${gradient} text-[#000509]`}
        aside={
          <div className="pointer-events-none absolute bottom-16 right-[3vw] top-36 hidden w-[40vw] lg:bottom-24 lg:top-48 lg:block">
            <img
              src={mascotBoxes}
              alt="Auctus mascot carrying boxes"
              className="h-full w-full origin-right scale-[1.25] object-contain drop-shadow-xl"
            />
          </div>
        }
      >
        Let's
        <br />
        <Alt>Talk</Alt>
      </PageHeader>

      <section className="px-5 pb-24 pt-8 lg:px-[2.3vw] lg:pb-40 lg:pt-12">
        <form
          onSubmit={handleSubmit}
          className="mx-auto flex max-w-[1100px] flex-col"
        >
          {sent ? (
            <div className="py-20">
              <p className={`${display} text-[clamp(4rem,9vw,9rem)]`}>
                Thank <Alt className="text-[#FF4C00]">You.</Alt>
              </p>
              <p className="mt-4 text-xl font-medium">
                We read every message and will write back soon.
              </p>
            </div>
          ) : (
            <>
              <label className="sr-only" htmlFor="n">
                Your name
              </label>
              <input
                id="n"
                name="name"
                required
                autoComplete="name"
                className={field}
                placeholder="Your name"
              />

              <label className="sr-only" htmlFor="b">
                Brand
              </label>
              <input
                id="b"
                name="brand"
                required
                autoComplete="organization"
                className={field}
                placeholder="Your brand"
              />

              <label className="sr-only" htmlFor="e">
                Email
              </label>
              <input
                id="e"
                name="email"
                required
                type="email"
                autoComplete="email"
                className={field}
                placeholder="Email"
              />

              <label className="sr-only" htmlFor="m">
                What do you want to grow?
              </label>
              <textarea
                id="m"
                name="message"
                rows={4}
                maxLength={3000}
                className={field}
                placeholder="What do you want to grow?"
              />

              {/* Honeypot anti-spam field */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="website">Website</label>
                <input
                  id="website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                />
              </div>

              <label className="mt-8 flex cursor-pointer items-start gap-3 text-sm font-medium">
                <input
                  type="checkbox"
                  name="consent"
                  required
                  className="mt-1 h-4 w-4 accent-[#FF4C00]"
                />
                <span>
                  I agree that Auctus may use my information to respond to
                  this inquiry.
                </span>
              </label>

              {error && (
                <p
                  role="alert"
                  className="mt-5 text-sm font-semibold text-red-600"
                >
                  {error}
                </p>
              )}

              <div className="mt-10">
                <Btn type="submit" tone="orange" disabled={loading}>
                  {loading ? "Sending..." : "Send it"}
                </Btn>
              </div>
            </>
          )}
        </form>
      </section>
    </>
  );
}