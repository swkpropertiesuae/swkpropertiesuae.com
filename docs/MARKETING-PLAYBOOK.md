# SWK Properties: marketing playbook

Owner: management · Last reviewed: 29 November 2026 · Companion to [GROWTH-STRATEGY.md](GROWTH-STRATEGY.md)

This is the routine the team runs every week. Each section says who does it, how often, and what "done" looks like.

Contact numbers to use everywhere:

| Desk | Number | Use for |
| --- | --- | --- |
| Sales | +971 55 155 4680 | Off-plan, secondary, handover, mortgages |
| General & Leasing | +971 56 433 0448 | Rentals, landlords, management, general |
| UK & International (Rex) | +44 7704 302019 | Rex's clients |

---

## 1. Articles: 2–4 a month, written by named agents

**Rules**
- Each article is written or approved by the named agent and carries their BRN. Never publish an article under an agent's name that they haven't read and approved.
- Every figure needs a source: a DLD transaction search, a developer price list, or a bank's published rate. Put the date next to each figure.
- Answer the question in the first two sentences, then go into detail. This is what Google AI Overviews, ChatGPT and Perplexity quote.
- Aim for 800–1,500 words, with one original photo or chart, links to 2–3 related site pages, and a final call to action that gives the right desk number.
- Publish in English, then add the Arabic version for the strongest pieces.

**Rotating topics** (agent chosen by language and specialism)

| Month | Topic | Suggested author |
| --- | --- | --- |
| Dec | Off-plan payment plans explained: 60/40 vs post-handover, with real examples | Issaadi |
| Dec | Renting in Dubai Marina: what AED 100K / 150K / 200K gets you this year | Fareed |
| Jan | Buying in Dubai from the UK: banking, transfer, Golden Visa, tax | Rex |
| Jan | JVC vs Dubai South for first investors: yields, service charges, resale | Talha |
| Feb | Handover checklist: snagging, DEWA, Ejari, service charges | Haseeb |
| Feb | Mortgages for non-residents: LTV, documents, timelines | Saifullah |
| Mar | Landlord guide: rent increases under the RERA index, Ejari renewals | Umar |
| Mar | Commercial offices on Sheikh Zayed Road: fit-out, licences, costs | Shahid |

**Monthly market report** (once real DLD data is available, see section 6): sales count, median AED per sq ft by community, the five biggest deals and a rental snapshot. One page, the same format every month.

---

## 2. Paid ads

Track every enquiry form, WhatsApp click and phone click in GA4 through GTM; the events already exist on the site: `enquiry_success`, `whatsapp_click`, `phone_click`, `property_search`. Import `enquiry_success` and `whatsapp_click` into Google Ads and Meta as conversions.

### Google Ads (search)

| Campaign | Example keywords | Landing page |
| --- | --- | --- |
| Off-plan Dubai | off plan property dubai, new launch dubai, [developer] new launch | `/off-plan` and project pages |
| Buy apartment | buy apartment dubai marina, 2 bedroom for sale downtown dubai | `/properties?purpose=buy&community=…` |
| Rent | apartment for rent dubai marina, 1 bed rent jvc | `/properties?purpose=rent&community=…` |
| Brand | swk properties, swk real estate dubai | `/` |
| Arabic | شقق للبيع في دبي, عقارات على الخارطة دبي | `/ar` |

- Use exact and phrase match only at first. Add negative keywords such as jobs, salary, course and free.
- Location: UAE, UK, India, Pakistan and Saudi Arabia, each in its own campaign so budgets can be compared.
- Ad text must carry the RERA ORN and must not promise returns. Check every claim against the RERA advertising rules.

### Meta (Facebook and Instagram)

- **Lead ads** for each off-plan launch. The form asks budget, timeline and WhatsApp number. Send the leads to SWK OS through the CRM integration.
- **Retargeting:** visitors to property pages in the last 30 days see carousels of the same listings.
- Every listing ad needs its Trakheesi permit number and QR code.

### Weekly review (Monday, 30 minutes)

Look at cost per lead and leads per campaign. Pause anything above twice your target cost per lead after AED 1,000 of spend, and move that budget to the best performer.

---

## 3. Social media calendar

| Day | Instagram ([@swk_properties_dubai](https://www.instagram.com/swk_properties_dubai/)) | LinkedIn ([SWK Properties LLC](https://www.linkedin.com/company/swk-properties-llc/)) | Facebook |
| --- | --- | --- | --- |
| Mon | Reel: 30–45 s walkthrough of a live listing (price and permit in the caption) | Market note: one chart and three bullets | Share the reel |
| Wed | Reel: "What AED X gets you in [community]" | Agent post: a lesson from a deal (no client names) | Share the article |
| Fri | Carousel: new launch facts (payment plan, handover, developer) | Article link | Share the carousel |
| Sat | Story: Q&A or office/team | (none) | (none) |

- Film vertically (9:16). Put the price, community and size on screen in the first two seconds.
- Each agent reposts on their own LinkedIn.
- Put a link to the matching website page in each bio, using UTM tags, for example `?utm_source=instagram&utm_medium=social&utm_campaign=reel_marina`.

---

## 4. Reviews: reply to every one within 24 hours

**Asking:** after every closed deal (sale, lease or handover), send the Google review link from SWK OS (see `docs/REVIEW-REQUESTS.md` in the SWKOS repo). Send it on the same day, by WhatsApp.

**Templates.** Personalise each reply. Never confirm a client's identity or deal details in public.

Positive (EN):
> Thank you, [first name]. It was a pleasure helping you with your [purchase/lease] in [community]. We're always here if you need anything. – [Agent], SWK Properties

Positive (AR):
> شكرًا جزيلًا [الاسم]. سعدنا بمساعدتك في [الشراء/الإيجار] في [المنطقة]، ونحن دائمًا في خدمتك. – [اسم المستشار]، إس دبليو كي العقارية

Negative (EN):
> Thank you for the feedback, and we're sorry this fell short. We'd like to put it right. Please call our office on +971 56 433 0448 or email info@swkpropertiesuae.com so a manager can look into it today.

Negative (AR):
> شكرًا على ملاحظاتك، ونعتذر عن هذه التجربة. نود معالجة الأمر، يرجى التواصل مع مكتبنا على ‎+971 56 433 0448 أو عبر info@swkpropertiesuae.com ليتابعه أحد المدراء اليوم.

Don't argue in public. If a review breaks Google's policies (spam, a fake account, a conflict of interest), flag it in Google Business Profile instead of replying.

---

## 5. WhatsApp: first reply within 5 minutes in working hours

Working hours: Mon–Fri 10:00–19:00, Sat 10:00–16:00, Sunday closed.

**Setup (WhatsApp Business app or API on both desk numbers)**
- **Greeting message:** "Welcome to SWK Properties (RERA ORN 51517). Are you looking to buy, rent, invest off-plan or sell? An advisor will reply within minutes."
- **Away message (outside working hours):** "Thanks for your message. Our office is closed now; an advisor will reply when we open (Mon–Fri from 10:00, Sat from 10:00). For urgent viewings, leave your preferred time here."
- **Labels:** New lead, Qualified, Viewing booked, Offer, Closed, Not interested.
- **Quick replies:** `/fees` (DLD 4%, agency 2% + VAT), `/docs` (passport, visa, Emirates ID), `/mortgage` (pre-approval steps), `/viewing` (asks for a date, time and the property reference).

**Process**
1. The desk owner on duty answers within 5 minutes. If they're on a viewing, a backup covers: Haseeb for sales, Fareed for leasing.
2. Qualify the lead within the first 3 messages: purpose, budget, area, timeline, cash or mortgage.
3. Log the conversation in SWK OS the same day, with the source and the property reference.
4. Follow up: same day, day 2, day 5, then weekly for a month.

**Measure it:** median first-reply time and the share of chats answered within 5 minutes, per desk per week. SWK OS or the WhatsApp Business API can report both.

---

## 6. Data the marketing depends on (blockers)

- **Real DLD transaction data.** SWK OS's "daily DLD sync" (`syncDailyDldTransactionsAndNews` in `src/server/routes/swk-ops.ts`) does not import DLD data. It inserts the same six hard-coded sample transactions every day, plus a templated news item. Replace it with a real import of the Dubai Land Department open transaction data (published on Dubai Pulse / data.dubai) before using these figures in the Market Pulse screen, valuations, market reports or ads.
- **Trakheesi permits** for every listing, without which listings can't be advertised or indexed.
- **A Google Business Profile**, without which there are no reviews to ask for.
