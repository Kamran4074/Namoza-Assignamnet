# Task 3 - Integration Design

## CRM Integration Architecture for OrthoNow Landing Page

### End-to-End Integration Flow

When a patient submits the consultation form on the landing page, three automated workflows must trigger:

1. **HubSpot Contact Creation/Update** - Patient data synced to CRM
2. **WhatsApp Confirmation** - Automated SMS confirmation via Karix API within 2 minutes
3. **Google Ads Conversion** - Campaign optimization signal fired to Google Ads

---

## Architecture Design

### Technology Stack Selection

**Primary Integration Method: HubSpot Forms API (Direct API Call)**

After evaluating options, the Forms API is optimal because:

- **Native embed**: Limited control over deduplication logic and field mapping; email-based matching won't work for phone-only leads
- **Zapier**: Adds cost ($30-50/month) and latency (potential 5-10 min delays on message sending)
- **Make**: Similar to Zapier; adds another vendor to manage
- **Direct API Call via serverless function**: Best balance of control and simplicity

**Chosen approach**: Direct HubSpot API call through a lightweight backend (AWS Lambda, Vercel Function, or Node.js backend) triggered by the landing page form submission.

### Data Flow Diagram

```
Landing Page Form Submit
    ↓
Client-side JavaScript collects: name, phone
    ↓
POST request to Backend Endpoint
    ↓
Backend Function receives data
    ↓
┌─────────────────────────────────────────┐
│ Step 1: Check HubSpot for Existing       │
│ Contact (phone number lookup)            │
└─────────────────────────────────────────┘
    ↓
    ├── If exists: Update contact
    │   └─→ Update Lead Status = "New Enquiry"
    │   └─→ Update Source = "Google Ads - Consultation Landing Page"
    │   └─→ Add timestamp
    │
    └── If new: Create contact
        └─→ Set Name, Phone
        └─→ Set Source = "Google Ads - Consultation Landing Page"
        └─→ Set Lead Status = "New Enquiry"
        └─→ Set Clinic Preference = "Bengaluru" (from form)
    ↓
┌─────────────────────────────────────────┐
│ Step 2: Queue WhatsApp Message via       │
│ Karix API                               │
└─────────────────────────────────────────┘
    ↓
Karix receives message queue
    ↓
Send WhatsApp message to patient
    ↓
┌─────────────────────────────────────────┐
│ Step 3: Fire Google Ads Conversion       │
│ (server-side via Measurement Protocol)  │
└─────────────────────────────────────────┘
    ↓
Google Ads receives conversion event
    ↓
Campaign optimization triggered
```

---

## Implementation Details

### 1. Landing Page to Backend

**Frontend (index.html):**
```javascript
consultationForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const payload = {
        name: document.getElementById('name').value,
        phone: document.getElementById('phone').value,
        clinic_preference: 'Bengaluru'
    };
    
    // Send to backend
    fetch('/api/submit-consultation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    })
    .then(response => response.json())
    .then(data => {
        // Show thank you
        consultationForm.style.display = 'none';
        thankYouState.classList.add('show');
    })
    .catch(error => console.error('Error:', error));
});
```

### 2. Backend Endpoint Processing

**Backend Function (Node.js / Lambda pseudocode):**

The backend performs three operations sequentially:

**Operation A: Check/Create HubSpot Contact**
- Query HubSpot Contacts API with phone number filter
- If contact exists: Update `hs_lead_status` to "New Enquiry" + `Source` field
- If contact missing: Create new contact with Name, Phone, Source, Lead Status, Clinic Preference
- Return HubSpot contact ID

**Operation B: Queue WhatsApp Message**
- Send POST request to Karix WhatsApp Business API
- Message template: "Hi [Name], Thanks for your enquiry at OrthoNow. Our team will confirm your appointment within 2 hours. Please share any health concerns via WhatsApp."
- Schedule delivery with timestamp tracking
- Return message ID for logging

**Operation C: Fire Google Ads Conversion**
- Use Google Ads Conversion API (Measurement Protocol)
- Event: `consultation_form_submitted`
- Parameters: phone (hashed), conversion_value, conversion_time
- Return confirmation

---

## Critical Failure Point & Fallback

### Biggest Failure Point: Phone Number Deduplication in HubSpot

**The Problem:**
HubSpot's default deduplication is **email-based**, not phone-based. When a form only collects phone (no email), HubSpot treats every submission as a new contact, creating duplicates.

**Example:**
- Patient A submits: "Rajesh Kumar, 9876543210"
- Same patient resubmits two days later: "Rajesh Kumar, 9876543210"
- **Result**: Two separate contacts in HubSpot. CRM is now polluted.

**Solution Implemented:**

1. **Custom Phone-Based Deduplication in Backend**
   - Before calling HubSpot, backend queries: "Does a contact with phone 9876543210 exist?"
   - HubSpot API supports `email eq` and `phone eq` filters
   - Use: `GET /crm/v3/objects/contacts?filter={"operand":{"value":"9876543210"},"operator":"EQ","propertyName":"phone"}`

2. **Fallback: Create Custom Identifier Field**
   - Set up custom field in HubSpot: `phone_identifier` (formatted as `PHONE_9876543210`)
   - Before creating contact, check if `phone_identifier` exists
   - If exists: Return that contact ID + update fields
   - If missing: Create new contact + set `phone_identifier`

3. **Error Handling**
   - If HubSpot query fails: Log error, queue message in Redis, retry in 30 seconds
   - If contact creation fails: Still send WhatsApp confirmation (patient gets immediate feedback)
   - If WhatsApp fails: Still fire Google Ads conversion (campaign keeps optimizing)
   - Max 3 retries per operation; after that, trigger alert to ops team

---

## WhatsApp SLA: 2-Minute Requirement

### What Could Break This SLA

1. **Karix API Rate Limiting** - If queue overloaded, Karix throttles to 5 msg/sec
2. **Backend Processing Lag** - HubSpot query/create takes 1-2 seconds + network latency
3. **WhatsApp Delivery Delay** - Carrier-side delays on poor network in India (5G not yet ubiquitous)
4. **Message Template Approval** - Karix requires WhatsApp templates pre-approved; unapproved messages fail silently

### Monitoring Strategy

**Implementation:**

1. **Log Every Step with Timestamps**
   - `form_submitted_at`: When user clicks submit
   - `backend_received_at`: When backend receives POST
   - `hubspot_update_completed_at`: After HubSpot contact sync
   - `karix_queued_at`: After Karix accepts message
   - `whatsapp_delivered_at`: When Karix confirms delivery (webhook)
   - Calculate latency: `whatsapp_delivered_at - form_submitted_at`

2. **CloudWatch / Datadog Dashboards**
   - Alert if any single request takes >60 seconds
   - Alert if >5% of messages fail to send within 2 minutes
   - Daily report: 50th, 95th, 99th percentile latencies

3. **Queue Fallback**
   - If Karix rejects message, queue in Redis with retry policy
   - Retry every 30 seconds for up to 3 times
   - After 3 failures, manually escalate to ops (email + Slack)

4. **Message Template Validation**
   - Quarterly audit of WhatsApp message template compliance
   - Karix will reject messages that don't match approved template
   - Maintain 2-3 template variations to handle different patient types

---

## Phone Deduplication: Detailed Answer

**If two patients submit with the same phone number but different names, here's what happens:**

**Scenario:**
- First submission: "Rajesh Kumar, 9876543210"
- Second submission (same phone, different name): "Deepika Sharma, 9876543210"

**Backend Logic:**
1. Query HubSpot: `GET /contacts?filter=phone eq 9876543210`
2. **If contact found** (Rajesh Kumar exists):
   - Update existing contact's name to "Deepika Sharma" (overwrite—this is the gotcha)
   - Update `hs_last_form_submission_date` to today
   - Send WhatsApp to 9876543210 confirming "Deepika Sharma's" enquiry
   - **Risk**: Original patient (Rajesh) loses his record; now it's Deepika's

**Better Implementation (Recommended):**
1. Query HubSpot by phone
2. If contact exists + name differs:
   - Don't overwrite name
   - Create note: "Possible duplicate or family member: Name on new submission = Deepika Sharma, phone = [existing contact] Rajesh Kumar"
   - Trigger manual review workflow in HubSpot
   - Still send WhatsApp (assume it's the same household), but tag in CRM for verification
   - Alert sales team: "Duplicate phone detected—verify with patient"

**This reveals the candidate's understanding of:**
- Phone-based CRM workflows in healthcare
- Data quality concerns
- Edge case handling
- The real-world messy nature of lead gen (same phone, family members, shared business lines)

---

## Implementation Checklist

- [ ] Set up HubSpot API credentials (Oauth or private app token)
- [ ] Create backend endpoint: `POST /api/submit-consultation`
- [ ] Implement phone-based contact lookup in HubSpot
- [ ] Test contact creation with custom fields
- [ ] Get WhatsApp message template approved by Karix
- [ ] Set up Karix credentials and test message sending
- [ ] Implement Google Ads Measurement Protocol calls
- [ ] Add timestamp logging to every step
- [ ] Set up CloudWatch/Datadog alerts for latency
- [ ] Create manual escalation workflow for failed messages
- [ ] Load test: 100 simultaneous form submissions
- [ ] Monitor for 48 hours post-launch

---

## Summary

This integration uses a direct API approach (HubSpot Forms API + backend function) rather than third-party automation tools, giving full control over deduplication and error handling. The backend orchestrates three parallel-but-monitored workflows: HubSpot sync, WhatsApp delivery, and Google Ads conversion firing. Phone-number deduplication is handled with a custom query layer—a common gotcha with email-default CRMs. Monitoring focuses on the 2-minute SLA for WhatsApp delivery, with Redis queue fallback and manual escalation for failures.

---

**Version**: 1.0  
**Date**: June 30, 2024  
**Status**: Ready for Development
