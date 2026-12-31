import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Case Studies - Smart Website Management',
  description: 'See how K59 Surf Hotel researches group trips and how Casa Can connects with dog owners looking for a trainer.',
  alternates: { canonical: 'https://www.smartwebsitemanagement.ca/case-studies' },
}

const CASE_STUDIES = [
  {
    id: 'k59',
    name: 'K59 Surf Hotel',
    location: 'El Salvador',
    tier: 'Helping a surf hotel reach group organizers',
    challenge: 'A booking form helps guests who already know the hotel. How could the team start conversations with surf schools and retreat organizers planning their next trip?',
    solution: 'We rebuilt the direct booking form and added email alerts for the hotel. In a separate bilingual dashboard, the owner can review group organizers, their travel plans and a draft introduction for each one.',
    result: 'The first five prospects included a yoga retreat with a natural opening for a surf weekend after checkout. The owner can see the research, edit the message and decide whether to send it.',
    tags: ['Direct bookings', 'Group outreach', 'English & Spanish'],
    link: 'https://www.k59surfhotel.com/',
  },
  {
    id: 'casa-can',
    name: 'Casa Can Centro Canino',
    location: 'Huizúcar, El Salvador',
    tier: 'Turning dog training questions into useful enquiries',
    challenge: 'A dog owner may start by asking why a dog pulls on the leash or panics when left alone. Casa Can wanted to reach owners at that moment and make it easy to ask a trainer for help.',
    solution: 'We designed a path from AskAboutMyDog.com to Casa Can. Owners describe their dog, the behaviour and their location before requesting help from a local trainer.',
    result: 'The enquiry gives the team a starting point for a personal reply. A trainer can ask when the behaviour happens and suggest a next step without making the owner repeat the whole story.',
    tags: ['Website design', 'Local enquiries', 'Follow-up'],
  },
]

export default function CaseStudiesPage() {
  return (
    <>
      <section className="bg-smw-navy">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
          <span className="text-xs font-semibold uppercase tracking-widest text-smw-accent">Case Studies</span>
          <h1 className="text-3xl sm:text-4xl font-bold text-white mt-2">Where the next customer comes from</h1>
          <p className="text-gray-400 mt-3 max-w-lg">
            One owner reaches out to group organizers. Another meets dog owners when they ask for help. Here’s how each approach works.
          </p>
        </div>
      </section>

      <section className="bg-smw-off-white bg-grid">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 space-y-8">
          {CASE_STUDIES.map((cs) => (
            <div key={cs.id} id={cs.id} className="scroll-mt-20 bg-white rounded-xl p-5 sm:p-8 border border-gray-100">
              <div className="flex flex-wrap items-center gap-2 mb-4">
                {cs.tags.map((tag) => (
                  <span key={tag} className="text-xs font-medium text-smw-accent bg-smw-accent/10 px-2.5 py-0.5 rounded">
                    {tag}
                  </span>
                ))}
                <span className="text-xs text-smw-slate">{cs.location}</span>
              </div>

              <h2 className="text-2xl font-bold text-smw-navy mb-2">{cs.name}</h2>
              <p className="text-sm text-smw-slate mb-6">{cs.tier}</p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <h3 className="font-semibold text-sm text-smw-navy mb-2 uppercase tracking-wider">Challenge</h3>
                  <p className="text-sm text-smw-slate leading-relaxed">{cs.challenge}</p>
                </div>
                <div>
                  <h3 className="font-semibold text-sm text-smw-navy mb-2 uppercase tracking-wider">Solution</h3>
                  <p className="text-sm text-smw-slate leading-relaxed">{cs.solution}</p>
                </div>
                <div>
                  <h3 className="font-semibold text-sm text-smw-navy mb-2 uppercase tracking-wider">Result</h3>
                  <p className="text-sm text-smw-slate leading-relaxed">{cs.result}</p>
                </div>
              </div>

              {cs.link && (
                <div className="mt-6 pt-4 border-t border-gray-100">
                  <a
                    href={cs.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-medium text-smw-accent hover:text-smw-accent-light transition-colors"
                  >
                    Visit live site &rarr;
                  </a>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 text-center">
          <h2 className="text-2xl font-bold text-smw-navy mb-4">Who would you like to reach?</h2>
          <p className="text-smw-slate mb-6 max-w-md mx-auto">Tell us what you sell and who you serve. We’ll help you choose a website, a focused landing page or a plan for reaching new customers.</p>
          <Link prefetch={false}
            href="https://go.smartwebsitemanagement.ca/"
            className="inline-flex items-center gap-2 bg-smw-accent text-white font-semibold px-6 py-3.5 rounded-lg hover:bg-smw-accent-light transition-colors text-sm"
          >
            Explore Sales Team
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
          </Link>
        </div>
      </section>
    </>
  )
}
