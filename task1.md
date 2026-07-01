# Task 1 - GTM Event Schema

## OrthoNow Event Tracking Strategy

This document outlines the complete event tracking schema for OrthoNow's website, covering all key user interactions from initial discovery through booking confirmation.

---

## Complete GTM Event Schema

| Event Name | Trigger Type | Parameters | GA4 Report | Purpose |
|---|---|---|---|---|
| `page_view` | Page Load | `page_title`, `page_location`, `page_referrer` | All Reports (default) | Track all page visits across site |
| `clinic_location_viewed` | Page View on Clinic Page | `clinic_name`, `clinic_city`, `page_url` | Events Report, Audience Segmentation | Monitor clinic page engagement by location |
| `blog_article_viewed` | Page View on Blog | `article_title`, `article_category`, `article_id` | Content Report | Track blog readership |
| `blog_scroll_depth` | Scroll Event (25%, 50%, 75%, 100%) | `scroll_depth_percent`, `article_title`, `time_on_page` | Engagement Report, Scroll Depth Analysis | Measure blog content engagement depth |
| `call_button_clicked` | Click on 'Call Now' Button | `button_location`, `clinic_name`, `page_section` | Events Report, Conversion Funnel | Track phone inquiry intent |
| `whatsapp_clicked` | Click on WhatsApp Widget | `widget_location`, `page_url`, `source_page` | Events Report, Engagement | Monitor WhatsApp inquiry channel usage |
| `patient_guide_download_started` | Form Load - PDF Download Gate | `form_type`, `form_location`, `page_url` | Funnel Report | Track gated content interest |
| `patient_guide_download_submitted` | Form Submit - PDF Download | `name_provided`, `phone_provided`, `form_completion_time` | Conversion Report, Audience | Identify qualified leads requesting resources |
| `patient_guide_download_completed` | File Download Trigger | `download_file_name`, `download_timestamp` | Conversion Report | Confirm successful PDF delivery |
| `booking_step_1_viewed` | Form Page Load - Step 1 | `step_number`, `form_name`, `page_url` | Funnel Report | Entry point to booking journey |
| `booking_step_1_complete` | Step 1 Form Submit | `step_number`, `clinic_selected`, `specialty_selected` | Funnel Report, Conversion | Track Step 1 completion and clinic preference |
| `booking_step_2_viewed` | Step 2 Page Display | `step_number`, `form_name`, `previous_step_completed` | Funnel Report | Monitor Step 2 entry |
| `booking_step_2_complete` | Step 2 Form Submit | `step_number`, `name_provided`, `phone_provided`, `preferred_date` | Funnel Report, Conversion | Track Step 2 completion with contact info |
| `booking_step_3_viewed` | Step 3 Page Display (Confirmation) | `step_number`, `form_name`, `booking_summary` | Funnel Report | Monitor confirmation page entry |
| `booking_step_3_complete` | Step 3 Submit - Booking Confirmed | `step_number`, `clinic_name`, `appointment_date`, `phone` | Conversion Report, Purchase Event | Track successful booking completion |
| `booking_form_abandoned` | Page Leave Event (if form partially filled) | `last_step_reached`, `time_on_form`, `exit_reason` | Funnel Report, Audience | Identify drop-off points for retargeting |
| `consultation_form_submitted` | Landing Page Form Submit | `form_type`, `source_page`, `clinic_preference` | Conversion Report, Google Ads | Primary conversion event for paid campaigns |

---

## 3-Step Booking Form - Funnel Tracking

### GTM Trigger Structure

Each step fires a custom trigger when the user completes that stage of the form.

### Step 1 - Clinic Location + Specialty Selection

**GTM Trigger**: `booking_step_1_complete` (on Step 1 form submit)

**DataLayer Push** (actual JSON):
```json
{
  "event": "booking_step_1_complete",
  "step_number": 1,
  "step_name": "location_specialty_selected",
  "clinic_location": "Bengaluru - Indiranagar",
  "specialty": "Knee Pain Treatment",
  "form_name": "appointment_booking",
  "page_url": "/booking",
  "timestamp": "2024-06-30T10:30:00Z"
}
```

**Why this matters**: Clinic preference is a key segmentation field for the client. If patients select Hyderabad clinics, they need different follow-up messaging than Bengaluru patients.

---

### Step 2 - Patient Details + Preferred Date

**GTM Trigger**: `booking_step_2_complete` (on Step 2 form submit)

**DataLayer Push** (actual JSON):
```json
{
  "event": "booking_step_2_complete",
  "step_number": 2,
  "step_name": "patient_details_entered",
  "patient_name": "Rajesh Kumar",
  "phone_number": "9876543210",
  "preferred_date": "2024-07-15",
  "clinic_location": "Bengaluru - Indiranagar",
  "specialty": "Knee Pain Treatment",
  "time_on_step_2": 240,
  "form_name": "appointment_booking",
  "timestamp": "2024-06-30T10:35:00Z"
}
```

**Why this matters**: Phone number is the lead identifier. Time spent on Step 2 reveals form friction (if users take 10+ minutes, the form is too complex).

---

### Step 3 - Confirmation + Booking Completion

**GTM Trigger**: `booking_step_3_complete` (on Step 3 form submit/booking confirmed)

**DataLayer Push** (actual JSON):
```json
{
  "event": "booking_step_3_complete",
  "step_number": 3,
  "step_name": "booking_confirmed",
  "patient_name": "Rajesh Kumar",
  "phone_number": "9876543210",
  "clinic_location": "Bengaluru - Indiranagar",
  "specialty": "Knee Pain Treatment",
  "appointment_date": "2024-07-15",
  "appointment_time": "14:00",
  "booking_confirmation_id": "APPT-20240630-001",
  "total_form_completion_time": 480,
  "form_name": "appointment_booking",
  "timestamp": "2024-06-30T10:40:00Z"
}
```

**Why this matters**: This is the final conversion event. The confirmation ID ties the booking back to CRM and email follow-up systems.

---

## Funnel Drop-off Tracking in GA4

### Setting Up GA4 Funnel Exploration

1. **Create Funnel**: Go to GA4 → Explore → Funnel Exploration
2. **Steps**:
   - Step 1: Event = `booking_step_1_complete`
   - Step 2: Event = `booking_step_2_complete`
   - Step 3: Event = `booking_step_3_complete`

3. **Breakdown by Dimension**:
   - Add `clinic_location` as a breakdown dimension to see drop-off by clinic
   - Add `specialty` to see which treatment types have highest abandonment

### Drop-off Analysis

- **Step 1 → Step 2 Drop-off**: If high, indicates clinic/specialty selection is unclear. Suggests UX or market messaging issue.
- **Step 2 → Step 3 Drop-off**: If high, indicates form friction in patient details entry or date selection. Likely a mobile UX issue.
- **Expected Benchmarks** (healthcare): ~70% completion from Step 1 → Step 2, ~85% from Step 2 → Step 3.

### GTM Implementation Notes

**Who writes the dataLayer push?**
- The **front-end developer** writes the `window.dataLayer.push()` code after each form step completes
- The **GTM/martech engineer** (you, in this context) defines the schema and briefs the dev team on:
  - What parameters are required
  - When each push should fire (on button click? on form validation success?)
  - What JavaScript events to listen for (form submit, button click, state change)

**Example brief to front-end dev**:
> "After the user clicks 'Next' on Step 1 and the form validates, push this event to dataLayer with clinic_location and specialty. Don't push if validation fails."

---

## Google Ads Conversion Recommendation

### Selected Conversion: `booking_step_3_complete`

**Why this conversion over others:**

1. **Highest Intent Signal**: By Step 3, the user has already selected a clinic, entered contact details, and chosen a date. This is a qualified lead, not just a click.

2. **Revenue Impact**: Confirmed bookings directly impact revenue. Google Ads can optimize toward actual appointments, not just form clicks.

3. **Lower Cost Per Acquisition**: Optimizing for deeper funnel steps (Step 3 vs. Step 1) actually reduces CPA because Google learns to send users who are more likely to complete the full journey.

4. **CRM Sync**: Step 3 completion syncs directly to HubSpot, creating immediate follow-up workflow. Step 1 clicks often don't convert.

5. **Avoid Over-counting**: If you import `booking_step_1_complete` AND `booking_step_3_complete`, you'll double-count conversions. One user = one conversion (at Step 3).

**How to import into Google Ads**:
- In GA4, mark `booking_step_3_complete` as a "Conversion Event" (toggle in Event settings)
- Link GA4 to Google Ads in Admin → Google Ads Links
- In Google Ads, add conversion action type "Website" and select the GA4 conversion
- Use this conversion as the primary optimization target for the consultation landing page campaign

**Monitoring**: Track ROAS (Return on Ad Spend) by campaign and clinic location using Google Ads → Conversions report filtered by `booking_step_3_complete` event.

---

## Summary Table - All Events and Flows

| Funnel Stage | Events | Key Parameters | CRM Sync |
|---|---|---|---|
| **Awareness** | `page_view`, `clinic_location_viewed` | page_title, clinic_name | None |
| **Consideration** | `call_button_clicked`, `whatsapp_clicked`, `patient_guide_download_submitted` | button_location, form_type | Email, SMS |
| **Decision** | `booking_step_1_complete`, `booking_step_2_complete`, `booking_step_3_complete` | clinic_location, phone, appointment_date | HubSpot Create Contact |
| **Conversion** | `booking_step_3_complete` | confirmation_id, appointment_date | HubSpot + Google Ads |
| **Engagement** | `blog_scroll_depth`, `booking_form_abandoned` | scroll_depth, last_step_reached | Audience Segment |

---

## Implementation Checklist

- [ ] Create GTM container for OrthoNow (if not exists)
- [ ] Add Google Analytics 4 tag (configuration ID: XXXXXXX)
- [ ] Create custom events in GA4 for booking steps
- [ ] Define all dataLayer variables in GTM
- [ ] Brief front-end dev on dataLayer push requirements
- [ ] Set up GA4 Funnel Exploration for booking steps
- [ ] Link GA4 to Google Ads
- [ ] Mark `booking_step_3_complete` as conversion in GA4
- [ ] Create Google Ads conversion action for GA4 sync
- [ ] Test all events in GA4 Realtime report
- [ ] Monitor for first week; adjust if needed

---

**Schema Version**: 1.0  
**Date**: June 30, 2024  
**Status**: Ready for Implementation
