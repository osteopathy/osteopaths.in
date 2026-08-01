import { createFileRoute, Link } from '@tanstack/react-router'

export const Route = createFileRoute('/about/osteopathy')({
  component: OsteopathyAboutPage,
})

function OsteopathyAboutPage() {
  return (
    <main className="page-wrap px-4 py-12">
      <section className="island-shell rounded-2xl p-6 sm:p-8">
        <p className="island-kicker mb-2">About osteopathy</p>
        <h1 className="display-title mb-3 text-4xl font-bold text-foreground sm:text-5xl">
          What osteopathy is and how it can support your care.
        </h1>
        <p className="m-0 max-w-3xl text-base leading-8 text-muted-foreground">
          Osteopathy is a hands-on approach to understanding and supporting the body’s natural ability to adapt, move, and recover. Here you can learn about common treatment steps, what to expect in a first appointment, and how to choose a practitioner who matches your needs.
        </p>
      </section>

      <section className="page-wrap mt-10 grid gap-8 sm:grid-cols-2">
        <article className="rounded-2xl border border-border bg-white p-6 shadow-sm dark:border-white/10 dark:bg-slate-950/80">
          <h2 className="text-xl font-semibold text-foreground">What to expect</h2>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            A first osteopathy visit usually includes a conversation about your health, movement assessment, and a discussion of treatment options. Therapists work with your consent and focus on the whole person, not just a single symptom.
          </p>
        </article>

        <article className="rounded-2xl border border-border bg-white p-6 shadow-sm dark:border-white/10 dark:bg-slate-950/80">
          <h2 className="text-xl font-semibold text-foreground">Finding the right practitioner</h2>
          <p className="mt-3 text-sm leading-7 text-muted-foreground">
            Look for experience, clear service descriptions, location, and patient-friendly communication. A good profile helps you compare credentials, availability, and booking details side by side.
          </p>
        </article>
      </section>

      <section className="page-wrap mt-10">
        <div className="rounded-2xl border border-border bg-[#dce4d2] p-6 text-[#183329] dark:border-white/10 dark:bg-[#17352b] dark:text-[#eef3e8]">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#3f6958] dark:text-[#a8c4a7]">Next step</p>
          <p className="mt-4 text-base leading-7 text-[#426256] dark:text-[#c2d3c3]">
            When you're ready, return to the directory to browse practitioner profiles and connect with the provider who feels right for you.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center justify-center rounded-full bg-[#1f503e] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#173f31]"
          >
            Return to directory
          </Link>
        </div>
      </section>
    </main>
  )
}
