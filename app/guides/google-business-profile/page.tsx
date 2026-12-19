import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';

export const dynamic = 'force-static';
export const metadata: Metadata = {
  title: 'Find and claim your Google Business Profile — Smart Website Management',
  description: 'Find, claim, verify and improve your Google Business Profile, including access requests and avoiding duplicate profiles.',
  alternates: { canonical: 'https://www.smartwebsitemanagement.ca/guides/google-business-profile' },
};

function H2({ children }: { children: ReactNode }) {
  return <h2 className="text-2xl font-bold mt-10 mb-4 text-smw-navy">{children}</h2>;
}
function H3({ children }: { children: ReactNode }) {
  return <h3 className="text-xl font-bold mt-8 mb-3 text-smw-navy">{children}</h3>;
}

export default function GoogleBusinessProfileGuide() {
  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-smw-slate leading-relaxed">
      <h1 className="text-3xl sm:text-4xl font-bold text-smw-navy">Your Google Business Profile: find it, claim it, keep it fresh</h1>
      <p className="mt-4">A free guide for business owners from Smart Website Management.</p>
      <H2>Why it matters</H2>
      <p>
        Your Google Business Profile is the box that shows up when someone searches your business name or looks on
        Google Maps. For many customers it&apos;s the first thing they see: your hours, phone number, directions,
        photos and reviews, all in one place. If it&apos;s wrong or missing, you lose people before they ever reach
        your website.
      </p>

      <H2>Step 1: Find your profile and save its link</H2>
      <ol className="list-decimal pl-6 space-y-1">
        <li>Open Google Maps and search your business name plus your city.</li>
        <li>Check that the address, phone number and photos belong to your business.</li>
        <li>Open the profile, choose Share, then Copy link.</li>
        <li>Save the link. You can include it in our <Link prefetch={false} href="/contact#contact-form" className="text-smw-accent underline">contact form</Link> so we can match your website preview to the right business.</li>
      </ol>
      <p className="mt-3">If you cannot find or manage your profile, follow the find-and-claim walkthrough below before creating anything new.</p>

      <H2>Step 2: Make it complete and accurate</H2>
      <p>Sign in at business.google.com and check each item:</p>
      <ul className="list-disc pl-6 space-y-1 mt-2">
        <li>
          Categories: pick the most specific primary category that fits what you actually do, then add a few true
          secondary ones.
        </li>
        <li>Services: list the main things people hire you for, in the words customers use.</li>
        <li>Description: two or three plain sentences. Say who you help, what you do and where. No keyword stuffing.</li>
        <li>
          Hours: regular hours plus holiday hours. Wrong hours are one of the fastest ways to lose a customer&apos;s
          trust.
        </li>
        <li>Contact: phone, website and address match your website, word for word where possible.</li>
        <li>
          Service area: if you go to customers rather than them coming to you, set your service area. You can hide
          your street address.
        </li>
      </ul>

      <H2>Step 3: Add real photos</H2>
      <p>
        Show your real storefront, team, workspace and finished work. Skip stock images. Add a few new ones every so
        often; a profile with recent photos looks alive.
      </p>

      <H2>Step 4: Keep it current</H2>
      <p>
        Whenever something changes (hours, phone number, services, a move), update Google and your website
        together. Five minutes of upkeep saves you from customers showing up to a locked door.
      </p>

      <H2>If Google can&apos;t find your business</H2>
      <p>
        Work through these in order. Most owners are done after the first two. Google decides some of the details (which
        verification method you get, how long a step takes), so follow what Google shows you on screen.
      </p>

      <H3>1. Find it on Google Maps and confirm it&apos;s yours</H3>
      <ol className="list-decimal pl-6 space-y-1">
        <li>Open Google Maps and search your business name plus your city (for example, &ldquo;Green Acres Lawn Care Halifax&rdquo;).</li>
        <li>Not showing up? Try your phone number, an old business name, or your street name.</li>
        <li>
          Open the profile and check the address or service area, phone number and photos. Only carry on if it is really
          your business, not one with a similar name.
        </li>
      </ol>

      <H3>2. Claim it (it&apos;s there, but nobody manages it)</H3>
      <ol className="list-decimal pl-6 space-y-1">
        <li>On the profile, choose <strong>Claim this business</strong> (it may say <strong>Own this business?</strong>).</li>
        <li>
          Sign in with the Google account you want to manage it with. Use an account you&apos;ll keep for the business,
          not a staff member&apos;s personal account.
        </li>
        <li>Check the details Google shows you, then pick a verification method (see step 5).</li>
      </ol>

      <H3>3. Add it (it isn&apos;t on Google at all)</H3>
      <ol className="list-decimal pl-6 space-y-1">
        <li>Search one more time (step 1). If it&apos;s there, claim it instead of adding a new one.</li>
        <li>Go to business.google.com and choose to add your business.</li>
        <li>Enter your business name and pick the category that best describes what you do.</li>
        <li>
          Say whether customers come to you (add your address) or you go to them (add your service area). If you work
          from home, you can hide your street address.
        </li>
        <li>Add your phone number and website, if you have one.</li>
        <li>
          If Google suggests an existing profile that matches yours while you&apos;re adding it, choose that one. Don&apos;t
          make a new one.
        </li>
        <li>Verify (see step 5).</li>
      </ol>

      <H3>4. Request access (someone else controls it)</H3>
      <p>
        This happens when a former employee, an old marketing agency or a previous owner set the profile up. When you try to
        claim it, Google tells you it&apos;s already managed and shows part of that person&apos;s email address.
      </p>
      <ol className="list-decimal pl-6 space-y-1 mt-2">
        <li>Choose <strong>Request access</strong> and fill in the form: your name, how you&apos;re connected to the business, and the access you need.</li>
        <li>Google emails the current manager and gives them a few days to reply. You get an email when they approve or deny it.</li>
        <li>
          If you know who it is, contact them yourself too. Asking a former agency or employee to add you as an owner is
          often the fastest fix.
        </li>
        <li>
          <strong>If nobody responds:</strong> check your request&apos;s status in the email Google sent you or at
          business.google.com. If the time to reply runs out, Google may let you claim and verify the profile yourself.
        </li>
        <li>
          <strong>If your request is denied</strong> and you&apos;re the rightful owner, contact Google Business Profile support
          through the Help Center and ask them to review it.
        </li>
      </ol>

      <H3>5. Verify it</H3>
      <p>
        Google chooses which methods you&apos;re offered. It depends on your type of business, where you are and the
        profile&apos;s history. You can&apos;t pick one Google hasn&apos;t offered, and some businesses need more than one.
      </p>
      <ul className="list-disc pl-6 space-y-2 mt-2">
        <li>
          <strong>Postcard:</strong> Google mails a code to your business address. It can take up to a couple of weeks.
          While you wait, don&apos;t change your business name, address or category, and don&apos;t request a new code.
          Either one can reset the wait.
        </li>
        <li><strong>Phone call or text:</strong> Google calls or texts a code to your business phone number. Enter it straight away.</li>
        <li><strong>Email:</strong> Google sends a code to an email address. Check your spam folder if it doesn&apos;t arrive.</li>
        <li>
          <strong>Video recording:</strong> you record one continuous video that shows where you are (street or signage),
          your business in action (tools, equipment, work vehicle or stock), and that you&apos;re in charge (unlocking the door,
          the till or office, or business paperwork). Google reviews it, which can take a few days.
        </li>
        <li>
          <strong>Live video call:</strong> you show the same things to a Google support agent on a scheduled video call.
          Have your signage, equipment and paperwork ready before the call.
        </li>
      </ul>
      <p className="mt-3">Once you&apos;re verified, edits you make can take a little while to show on Google.</p>

      <H3>6. Never create a duplicate</H3>
      <p>
        Keep one profile per business. A second profile splits your reviews, confuses customers and can get both profiles
        suspended. Don&apos;t start a new one while a claim, an access request or a verification is waiting. If a duplicate
        already exists, ask Google support to remove or merge it. Don&apos;t just leave both.
      </p>

      <p className="mt-4">
        Still stuck?{" "}
        <a
          href="/contact#contact-form"
          data-guide-contact
          className="font-medium underline"
          
        >
          Contact us
        </a>{" "}
        and tell us what you&apos;re seeing.
      </p>
    </article>
  );
}
