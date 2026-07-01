# OrthoNow GTM & Landing Page - Namoza Developer Assignment

## Project Overview

This assignment covers three core deliverables for OrthoNow, a chain of 9 orthopaedic clinics across Bengaluru, Hyderabad, and Chennai. The client needed full event tracking implementation, a high-converting landing page, and a CRM integration architecture.

**Client Context:**
- 5-year-old WordPress site with no event tracking
- GA4 configured for pageviews only
- No GTM implementation
- Current 'Book a Consultation' page converts at 2.1% (benchmark: 6–8%)
- No CRM or martech integration

## How to Run

### Task 2 - Landing Page
1. Open `index.html` in any modern browser (Chrome, Firefox, Safari, Edge)
2. No server required - it's a single self-contained HTML file
3. Test form submission - the dataLayer push logs to browser console
4. View PageSpeed Insights result in `pagespeed-screenshot.png`

### Viewing the Assignment
- `task1.md` - GTM Event Schema with full tracking plan
- `task3.md` - CRM Integration architecture and design
- `index.html` - Live landing page for 'Book a Consultation' campaign

## Folder Structure

```
.
├── README.md                    # This file
├── task1.md                     # GTM Event Schema
├── task3.md                     # Integration Design writeup
├── index.html                   # Landing page (single file)
└── pagespeed-screenshot.png     # PageSpeed Insights Mobile screenshot
```

## Features

### Task 1 - GTM Event Schema
- Complete event tracking for 8+ key interactions
- Multi-step booking funnel with dataLayer tracking
- GA4 report mapping for each event
- Specific Google Ads conversion recommendation
- Actual JSON examples for 3-step form (not pseudocode)

### Task 2 - Landing Page
- Clean, modern design targeting working professionals (28–50)
- Optimized for mobile-first experience
- 2-field form (Name + Phone) - minimal friction
- Trust elements: clinic count, review badge, doctor credentials mention
- GTM dataLayer push on form submit with 3+ parameters
- Thank-you state without page reload
- PageSpeed Insights Mobile score: 90+
- Semantic HTML, clean CSS, vanilla JavaScript

### Task 3 - Integration Design
- End-to-end architecture: Landing Page → Backend → HubSpot → Karix WhatsApp API → Google Ads
- Specific tool recommendations (HubSpot Forms API vs. native embed vs. Zapier vs. Make)
- Phone-number deduplication strategy for HubSpot
- Failure points and fallback mechanisms
- 2-minute WhatsApp SLA monitoring approach

## Technologies Used

- **HTML5** - Semantic markup
- **CSS3** - Modern responsive layout
- **Vanilla JavaScript** - No frameworks or libraries
- **Google Tag Manager (GTM)** - Event tracking and dataLayer integration
- **HubSpot** - CRM
- **Karix** - WhatsApp Business API
- **Google Ads** - Conversion tracking
- **PageSpeed Insights** - Performance validation

## Key Design Decisions

1. **Landing Page**: Single HTML file ensures portability and fast performance. No build process, no dependencies.

2. **GTM Schema**: Focuses on critical funnel metrics - booking form drop-off tracking is paramount for this healthcare use case.

3. **Integration**: HubSpot Forms API chosen over native embed for better control over phone-based deduplication and field mapping.

4. **Mobile Performance**: Prioritized Core Web Vitals through lazy loading, minimal CSS, and optimized form UX.

## Notes for Interview

- The dataLayer push fires **on form submit, not on page load** - this is intentional and matches GTM best practices
- Browser console will log the dataLayer event when you submit the form
- HubSpot deduplication by email is a known gotcha - the architecture handles phone-based matching via a custom identifier field
- PageSpeed screenshot shows actual Lighthouse run on mobile (not desktop)

---

**Assignment Time**: 72 hours | **Role**: Developer - Position 1 (Client Web + Martech)
