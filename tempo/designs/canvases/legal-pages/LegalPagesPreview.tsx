const policySections = [
  "The platform",
  "Public profiles",
  "Appointments and Clients",
  "Provider workspace",
  "Information and updates",
];

function PolicyPreview({ title, intro, sectionCopy }: { title: string; intro: string; sectionCopy: string[] }) {
  return (
    <div style={{ background: "#f4f6ed", color: "#173b32", minHeight: "100%", fontFamily: "Inter, Arial, sans-serif" }}>
      <header style={{ alignItems: "center", borderBottom: "1px solid #d8dfd2", display: "flex", justifyContent: "space-between", padding: "22px 38px" }}>
        <div style={{ fontFamily: "Georgia, serif", fontSize: 24, fontWeight: 700 }}>osteopaths.in</div>
        <div style={{ alignItems: "center", display: "flex", gap: 22, fontSize: 13 }}>
          <span>Find an osteopath</span>
          <span>For providers</span>
          <span style={{ background: "#d8f05a", borderRadius: 999, padding: "10px 16px" }}>Back to home</span>
        </div>
      </header>
      <main style={{ display: "grid", gap: 54, gridTemplateColumns: "190px 1fr", margin: "0 auto", maxWidth: 1040, padding: "64px 38px 100px" }}>
        <aside>
          <div style={{ color: "#6f8178", fontSize: 11, letterSpacing: 1.4, marginBottom: 16, textTransform: "uppercase" }}>Legal</div>
          {policySections.map((section, index) => <div key={section} style={{ borderLeft: index === 0 ? "2px solid #4c8370" : "2px solid transparent", color: index === 0 ? "#173b32" : "#71827a", fontSize: 13, padding: "9px 0 9px 14px" }}>{section}</div>)}
          <div style={{ borderTop: "1px solid #d8dfd2", color: "#4c8370", fontSize: 13, marginTop: 24, paddingTop: 18 }}>Read the other policy →</div>
        </aside>
        <article style={{ maxWidth: 690 }}>
          <div style={{ color: "#4c8370", fontSize: 12, letterSpacing: 1.3, marginBottom: 18, textTransform: "uppercase" }}>Effective 18 August 2026</div>
          <h1 style={{ fontFamily: "Georgia, serif", fontSize: 56, fontWeight: 400, letterSpacing: -1.8, lineHeight: 1.02, margin: "0 0 24px" }}>{title}</h1>
          <p style={{ color: "#526b61", fontSize: 19, lineHeight: 1.55, margin: "0 0 44px", maxWidth: 620 }}>{intro}</p>
          <div style={{ borderTop: "1px solid #cbd6ca" }}>
            {["A directory, not a care provider", "Information shared by service providers", "Booking requests and Client records", "Tools for service providers", "How we keep this clear"].map((heading, index) => <section key={heading} style={{ borderBottom: "1px solid #cbd6ca", padding: "28px 0 30px" }}><h2 style={{ fontFamily: "Georgia, serif", fontSize: 25, fontWeight: 400, margin: "0 0 12px" }}>{index + 1}. {heading}</h2><p style={{ color: "#526b61", fontSize: 15, lineHeight: 1.7, margin: 0 }}>{sectionCopy[index]}</p></section>)}
          </div>
        </article>
      </main>
      <footer style={{ background: "#173b32", color: "#f4f6ed", display: "flex", justifyContent: "space-between", padding: "25px 38px", fontSize: 12 }}><span>osteopaths.in</span><span>Privacy Policy &nbsp; · &nbsp; Terms and Conditions</span></footer>
    </div>
  );
}

export function TermsPreview() {
  return <PolicyPreview title="Terms and Conditions" intro="The rules for using osteopaths.in to discover service providers, review public profiles, and request appointments." sectionCopy={["osteopaths.in helps Clients understand, compare, and connect with independent osteopaths. The platform does not provide osteopathic care or guarantee a provider's claims, availability, or outcome.", "Service providers author the public profiles, offerings, practice locations, credentials, articles, FAQs, testimonials, and social links they choose to publish. They are responsible for keeping that information accurate.", "A Client can send a booking request with contact details, an offering, a practice location, a preferred time, and notes. The service provider decides how to respond and owns its Client and Appointment records.", "Service providers may use onboarding, appointments, Conversations, uploads, notifications, and analytics to manage their practice. Platform access does not transfer ownership of provider-authored content or provider-owned Client records.", "This page should identify the legal entity, governing law, contact route, and effective date. Those details require legal-owner review before publication."]} />;
}

export function PrivacyPreview() {
  return <PolicyPreview title="Privacy Policy" intro="How osteopaths.in handles information when Clients browse the directory, contact a service provider, or providers build their public presence." sectionCopy={["We collect information needed to operate a public osteopathy directory and provider workspace, including browsing activity, User identity details, and technical information such as theme preferences and cookies.", "Public profiles may include a provider's name, credentials, description, practice locations, offerings, contact details, testimonials, articles, FAQs, events, and social links. Providers choose what they publish.", "Booking requests can include a Client's name, phone, optional email, requested offering, practice location, preferred time, and notes. A service provider receives and manages the resulting Appointment and its private Client profile.", "Provider onboarding and workspace features may process profile details, credentials, availability, messages, uploads, notifications, and analytics so service providers can manage their practice and respond to Clients.", "The final policy should state retention, deletion, access, correction, export, objection, security, cookie, international-transfer, and privacy-contact details after the legal owner confirms them."]} />;
}
