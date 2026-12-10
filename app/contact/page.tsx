"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowRight, ChevronDown, ChevronRight, Mail, MapPin } from "lucide-react"
import styles from "@/styles/pages/contact.module.css"

export default function ContactPage() {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle")
  const [error, setError] = useState<string | null>(null)
  const phoneDisplay = "+92 3028222893"
  const phoneHref = "https://wa.me/923028222893"
  const whatsappDisplay = "+92 321 9231111"
  const whatsappHref = "https://wa.me/923219231111"

  const WhatsAppIcon = ({ className = "" }: { className?: string }) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    </svg>
  )

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setStatus("loading")
    setError(null)

    const form = e.currentTarget
    const formData = new FormData(form)
    const payload = {
      product: "Contact",
      name: String(formData.get("name") || ""),
      email: String(formData.get("email") || ""),
      phone: String(formData.get("phone") || ""),
      company: String(formData.get("company") || ""),
      subject: String(formData.get("subject") || ""),
      message: String(formData.get("message") || ""),
    }

    try {
      const res = await fetch("/api/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      if (!res.ok) throw new Error("Failed to submit")
      setStatus("success")
      form.reset()
    } catch {
      setStatus("error")
      setError("Submission failed. Please try again.")
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.grid}>
          {/* Left column */}
          <div>
            <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
              <Link href="/" className={styles.breadcrumbLink}>Home</Link>
              <span className={styles.breadcrumbSep}>/</span>
              <span className={styles.breadcrumbActive}>Contact</span>
            </nav>
            <h1 className={styles.pageTitle}>Let&apos;s talk about your next setup.</h1>
            <p className={styles.pageDesc}>
              Use the form to reach our team for product questions, showroom visits, or business solutions.
            </p>

            <div className={styles.cardList}>
              <Link href="/shop" className={styles.contactCard}>
                <div>
                  <p className={styles.contactCardLabel}>Shop</p>
                  <p className={styles.contactCardTitle}>Browse equipment</p>
                </div>
                <div className={styles.contactCardIcon}>
                  <ArrowRight className="h-5 w-5" />
                </div>
              </Link>

              <a href="mailto:info@combaxxfitness.com" className={styles.contactCard}>
                <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                  <div className={styles.contactCardIcon}>
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <p className={styles.contactCardLabel}>Email</p>
                    <p className={styles.contactCardTitle}>info@combaxxfitness.com</p>
                  </div>
                </div>
                <ArrowRight className={`h-5 w-5 ${styles.arrowIcon}`} />
              </a>

              <a href={phoneHref} target="_blank" rel="noopener noreferrer" className={styles.contactCard}>
                <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                  <div className={styles.contactCardIcon}>
                    <WhatsAppIcon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className={styles.contactCardLabel}>WhatsApp</p>
                    <p className={styles.contactCardTitle}>{phoneDisplay}</p>
                  </div>
                </div>
                <ArrowRight className={`h-5 w-5 ${styles.arrowIcon}`} />
              </a>

              <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className={styles.contactCard}>
                <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                  <div className={styles.contactCardIcon}>
                    <WhatsAppIcon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className={styles.contactCardLabel}>WhatsApp</p>
                    <p className={styles.contactCardTitle}>{whatsappDisplay}</p>
                  </div>
                </div>
                <ArrowRight className={`h-5 w-5 ${styles.arrowIcon}`} />
              </a>

              <a
                href="https://maps.app.goo.gl/FWGYBRjjQ18MJ5hr6"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.contactCard}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                  <div className={styles.contactCardIcon}>
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <p className={styles.contactCardLabel}>Showrooms</p>
                    <p className={styles.contactCardTitle}>Visit &amp; test in person</p>
                  </div>
                </div>
                <ArrowRight className={`h-5 w-5 ${styles.arrowIcon}`} />
              </a>
            </div>
          </div>

          {/* Right column: form */}
          <div>
            <div className={styles.formBox}>
              <div className={styles.formHeader}>
                <div>
                  <h2 className={styles.formTitle}>Send a Message</h2>
                  <p className={styles.formSubtitle}>Share a few details and we&apos;ll get back to you shortly.</p>
                </div>
                <div className={styles.responseBadge}>
                  <span className={styles.responseBadgeInner}>Response 24–48h</span>
                </div>
              </div>

              <form onSubmit={handleSubmit} className={styles.form}>
                <div className={styles.formRow}>
                  <input name="name" placeholder="Your Name" className={styles.input} required />
                  <input type="email" name="email" placeholder="Email Address" className={styles.input} required />
                </div>
                <div className={styles.formRow}>
                  <input name="phone" placeholder="Phone" className={styles.input} required />
                  <input name="company" placeholder="Company / Organization" className={styles.input} required />
                </div>
                <div className={styles.selectWrap}>
                  <select name="subject" className={styles.select} defaultValue="" required>
                    <option value="" disabled className="bg-black">Select a subject</option>
                    <option value="Product Inquiry" className="bg-black">Product Inquiry</option>
                    <option value="Showroom Visit" className="bg-black">Showroom Visit</option>
                    <option value="Business / B2B" className="bg-black">Business / B2B</option>
                    <option value="Support" className="bg-black">Support</option>
                  </select>
                  <div className={styles.selectChevron}>
                    <ChevronDown className="h-5 w-5" />
                  </div>
                </div>
                <textarea name="message" placeholder="Tell us what you need" rows={5} className={styles.textarea} required />

                <div className={styles.formActions}>
                  <button type="submit" disabled={status === "loading"} className={styles.submitBtn}>
                    {status === "loading" ? "Sending..." : "Send Message"}
                    <ChevronRight className={`h-4 w-4 ${styles.submitArrow}`} strokeWidth={3} />
                  </button>
                  <p className={styles.disclaimer}>
                    By submitting, you agree to be contacted about your request.
                  </p>
                </div>

                {status === "success" && <p className={styles.successMsg}>Thanks! Your message has been sent.</p>}
                {status === "error" && <p className={styles.errorMsg}>{error}</p>}
              </form>
            </div>
          </div>
        </div>

        <section className={styles.mapSection} aria-label="Showroom location">
          <div className={styles.mapHead}>
            <p className={styles.mapEyebrow}>Location</p>
            <h2 className={styles.mapTitle}>Find our showroom</h2>
          </div>
          <div className={styles.mapFrame}>
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d221175.49523403327!2d68.6016572!3d29.9832488!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0xe57323bfed1fa7f%3A0x73f9648c71662b46!2sCombaxx%20Fitness!5e0!3m2!1sen!2s!4v1796556238588!5m2!1sen!2s"
              title="Combaxx Fitness showroom on Google Maps"
              width="600"
              height="450"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>
        </section>
      </div>
    </div>
  )
}
