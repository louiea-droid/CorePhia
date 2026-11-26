# Search and AI visibility plan

Written 2026-11-26 after the AEO/GEO test. On-site readiness scored about 85%, real visibility
about 10 to 15%: the site is in good shape, but search engines and AI tools don't know CorePhia
exists yet. Everything below is the off-site work that closes that gap, plus one decision for
Dr. Antonious.

Use the same details everywhere. Consistency is what makes Google and the AI tools treat the
listings as one business:

- Name: **CorePhia** (legal name CorePhia Health PLLC)
- Phone: **+1 (866) 849-2673**
- Website: **https://corephia.com**
- Email: **care@corephia.com**
- Category: **Weight loss service**
- Area: Florida (service-area business, address hidden), based in Tampa
- Visits: online and in person
- Description: reuse the 640-character one already written for the Business Profile

## 1. Listings and profiles (do first)

### Google Business Profile
1. Sign in at business.google.com with the business Google account.
2. Check the suspension status. If it is still suspended, finish the appeal with the documents
   Google asks for: the Sunbiz registration for CorePhia Health PLLC, Dr. Antonious's Florida
   medical license, and proof of address.
3. Once it is back: category "Weight loss service", service area Florida (hide the street
   address), phone, website, hours, and the description.
4. Add photos: the logo, the office if patients are seen there, and the team once there is a
   real headshot.
5. Turn on messaging if someone will answer it during working hours.
6. Copy the review link: Home > "Ask for reviews". It looks like `https://g.page/r/...`. Send it
   to me; it goes into `REVIEW_URL` in `src/lib/siteContact.js` and turns on "Leave us a review"
   in the footer.
7. Post once or twice a month (a guide, a tip, an update). Active profiles rank better.

### Bing Places and Bing Webmaster Tools
ChatGPT search and Copilot answer from Bing, so this one matters for AI.
1. bingplaces.com: sign in with a Microsoft account, choose "Import from Google Business
   Profile" once Google is reinstated (or enter the details by hand), then verify.
2. bing.com/webmasters: add corephia.com. The fastest verification is "Import from Google
   Search Console". Submit `https://corephia.com/sitemap.xml`.
3. After every deploy, run `npm run indexnow`. It tells Bing which pages changed.

### Apple Business Connect
1. businessconnect.apple.com, sign in with an Apple ID, add the business.
2. Same details as above. This is what Siri and Apple Maps use.

### Directories (one afternoon)
Create or claim a listing on each, with the details above:
- Healthgrades and WebMD (physician profile for Dr. Antonious, listing CorePhia)
- Doximity (his profile; add CorePhia as his practice and link corephia.com)
- Yelp for Business
- BBB (accredited listing is optional; the free profile is enough to start)
- Tampa Bay Chamber or a local business association

### Social profiles
Create them under the name CorePhia, with the same description, phone and website:
- Instagram and Facebook (where the ads run)
- LinkedIn company page
- YouTube channel (for the how-it-works video when it exists)

Send me the profile links. They go into the footer (`socialLinks` in `Footer.jsx`, which shows
the Social block as soon as one link is real) and into `sameAs` in the business data in
`index.html`, which is how AI tools connect the profiles to the website.

## 2. Reviews

Reviews are what AI tools look at when someone asks "best weight loss program in Tampa".
- The footer link is built and waits for the review link (step 6 above).
- Ask accepted patients after their first few visits, not before. A short email from the
  Email templates page (purpose "New email") with the review link works well.
- Never offer anything in return for a review, and never write or post reviews for patients.
- Reply to reviews without confirming that the person is a patient or mentioning their care
  (HIPAA). "Thank you for the kind words" is safe; "glad your treatment went well" is not.

## 3. Name the physician (decision for Dr. Antonious)

The site deliberately doesn't name him (2026-09-30). For a health site this is now the biggest
on-site gap: Google and AI tools rate medical content higher when a named, credentialed
physician stands behind it, and "who is the doctor at CorePhia?" currently has no answer.

If he agrees, the change is small:
- His name and credentials on About and in the "Medically reviewed by" line.
- A real headshot (the illustrated placeholder stays until then).
- A `Physician` entry in the structured data, linked to his Doximity or Healthgrades profile.

Until he decides, nothing changes on the site.

## 6. Press and links (how)

Links from trusted sites are still the strongest ranking signal, and AI tools quote sources
that other sources quote.
1. **Local press.** Pitch a short story to Tampa Bay Business Journal, Tampa Bay Times health,
   or a local TV health segment: a physician-built program that pairs a dietitian, an exercise
   plan and medical care. Lead with what's different, not the price.
2. **Expert quotes.** Sign Dr. Antonious up on Qwoted or Featured.com. Journalists post
   questions ("how do you keep weight off?"), he answers in two or three sentences, and the
   article links back. One answer a week is plenty. (This needs him to be named; see 3.)
3. **Podcasts.** Local health, fitness and business podcasts look for guests. One hour of
   talking produces a link and an audio clip for social.
4. **Partners.** Gyms, physical therapists, primary care practices and employers in Tampa may
   list CorePhia as a referral partner on their sites.
5. **Guides as link bait.** The guides are written to be cited. Share them on social and in
   the newsletter of any partner willing to include them.

## 7. Measuring

1. **Google Search Console** (monthly): Performance > Search results, filter Pages to
   `/guides/` to see which questions bring visitors. Check Indexing > Pages for errors.
2. **Bing Webmaster Tools** (monthly): same, for Bing and the AI tools that use it.
3. **Google Analytics, AI visitors:** Admin > Data display > Channel groups > create a new
   group, copy the default one, and add a channel "AI assistants" above Referral with the
   condition Source matches regex:
   `chatgpt\.com|openai\.com|perplexity\.ai|copilot\.microsoft\.com|gemini\.google\.com|claude\.ai`
   Then Reports > Acquisition > Traffic acquisition, switch to the new group.
4. **Ask the AI tools yourself** once a month: "medical weight loss program in Florida",
   "how much does medical weight loss cost in Florida", "online weight loss doctor Florida".
   Note whether CorePhia comes up and which page is quoted.

## Done on the site (2026-11-26, not deployed yet)

- Business data: email, contact point, price range, payment, topics, Florida-wide.
- Guides: dates, sources list, 6 new guides (cost; online visits; menopause; keeping weight
  off; lab tests; dietitian vs nutritionist). The 5 newest need Dr. Antonious to read them;
  until then they show no "Medically reviewed" line.
- Common questions on the homepage and cost questions on Membership.
- `llms-full.txt`, IndexNow, About page markup, sitemap dates.
