# Product Requirements Document: PT Intake Form
## Design, UI & UX Specifications

**Version:** 1.0  
**Date:** January 2025  
**Focus:** Design, UI, and UX only (no technical implementation)

---

## 1. Overview

### 1.1 Purpose
This PRD defines the design, user interface, and user experience requirements for a two-stage Physical Therapy intake form system. The form balances clinical comprehensiveness with patient ease-of-use, ensuring high completion rates while providing therapists with essential pre-visit information.

### 1.2 Design Philosophy
- **Patient-first**: Minimize cognitive load, maximize completion rates
- **Clinical preparation**: Provide enough information for PT to prepare, not replace evaluation
- **Progressive disclosure**: Show information when needed, hide complexity until required
- **Trust & reliability**: Professional aesthetics that build confidence

### 1.3 Primary Goals
1. **Stage 1**: Convert visitor → scheduled patient (3 minutes)
2. **Stage 2**: Prepare PT for first visit (8-25 minutes, variable)
3. **Reduce abandonment**: Support both digital and paper workflows
4. **Ensure data transfer**: Reliable EMR integration with clear confirmation states

---

## 2. Design System Application

### 2.1 Cairos Design System Integration

**Colors:**
- **Primary Backgrounds:**
  - Off-White: `#FFFFFC` (bg-cairos-bg) - Main page background
  - Light Background: `#F8F8F8` (bg-cairos-bgSecondary) - Card backgrounds, section dividers
  - Accent Gray: `#EAE5E3` (border-cairos-border) - Borders, subtle backgrounds

- **Brand & Status:**
  - Brand Primary: `#333f91` (text-cairos-primary) - Primary buttons, active states, links
  - Success: `#62bd2d` (text-cairos-success) - Completion indicators, success messages
  - Warning: `#ff9e0b` (text-cairos-warning) - Warning states, soft-required prompts
  - Alert: `#e1516c` (text-cairos-alert) - Error states, required field indicators

**Typography:**
- **Primary Typeface:** Avenir
  - Weights: 400 (Regular), 500 (Medium), 700 (Bold)
  - Fallback: System UI, Sans-serif

- **Hierarchy:**
  - **H1 / Bold / 48px**: Page titles, major section headers
  - **H2 / Bold / 36px**: Section titles, confirmation screens
  - **H3 / Semibold / 30px**: Subsection headers, card titles
  - **Body Large / Regular / 18px**: Primary body text, form labels
  - **Body / Regular / 16px**: Secondary text, helper text
  - **Body Small / Regular / 14px**: Captions, timestamps, metadata

**Spacing & Layout:**
- **Base unit:** 8px
- **Common spacing:** 16px, 24px, 32px, 48px
- **Border radius:** 24px (cards, buttons, input fields)
- **Card padding:** 32px
- **Max-width containers:** Centered layouts with generous whitespace
- **Shadow:** Subtle, custom shadow stack for depth without clutter

**Components:**
- **Buttons:** 24px border radius, brand blue primary, white text
- **Input fields:** 24px border radius, subtle borders, ample padding
- **Cards:** 24px border radius, 32px padding, subtle shadow
- **Status indicators:** Rounded tags with icons

---

## 3. Stage 1: Appointment Booking

### 3.1 Design Principles
- **Linear flow**: No branching, must complete in sequence
- **Minimal friction**: Only essential fields for booking
- **Clear progress**: Visual indication of steps (1 of 4, 2 of 4, etc.)
- **Mobile-first**: Optimized for mobile completion

### 3.2 Screen 1: Contact Information

**Layout:**
- Centered card (max-width: 600px) on off-white background
- Card background: Light gray (`#F8F8F8`)
- Progress indicator at top: "Step 1 of 4"

**Header:**
- H2: "Schedule Your Physical Therapy Appointment"
- Body text: "Let's start with some basic information"

**Form Fields:**
- **First Name** (required)
  - Input: 24px radius, full width, 16px padding
  - Label: Body Large, dark gray
  - Required asterisk: Alert red (`#e1516c`)
  - Validation: Inline error message below field (red text, 14px)

- **Last Name** (required)
  - Same styling as First Name

- **Date of Birth** (required)
  - Date picker with calendar icon
  - Format: MM/DD/YYYY
  - Validation: Must be in past, calculates age for backend logic
  - Helper text: "We use this to calculate your age"

- **Phone** (required)
  - Masked input: (___) ___-____
  - Validation: 10 digits required
  - Format: Auto-formats as user types

- **Email** (required)
  - Input with email validation icon
  - Validation: Format check (xxx@xxx.xxx)
  - Error message: "Please enter a valid email address"

**Button:**
- Primary button: "Continue"
- Styling: Brand blue background, white text, 24px radius, full width
- State: **DISABLED** until all fields valid
  - Disabled state: Light gray background, gray text, reduced opacity (60%)
- Enabled state: Brand blue, white text, hover effect (slight darken)

**Visual Design:**
- Clean, minimal layout
- Generous spacing between fields (24px)
- No decorative elements
- Focus states: Blue border (2px) on active input

---

### 3.3 Screen 2: Insurance Information

**Layout:**
- Same card structure as Screen 1
- Progress: "Step 2 of 4"

**Header:**
- H2: "Insurance Information"
- Body text: "This helps us verify your coverage"

**Form Fields:**
- **Insurance Company** (required)
  - Dropdown/Select component
  - Options:
    - Medicare
    - Blue Cross Blue Shield
    - Aetna
    - UnitedHealthcare
    - Cigna
    - Other
    - I don't have insurance / I'll pay cash
  - Styling: 24px radius, brand blue border on focus

- **Member ID** (required)
  - Text input
  - Validation: Cannot be empty

- **Upload Insurance Card** (optional)
  - Section header: "Upload Insurance Card (optional)"
  - Two upload areas side-by-side (mobile: stacked)
  - **Front of card:**
    - Upload area: Dashed border, light gray background
    - Icons: 📷 "Take Photo" | 📁 "Upload File"
    - Preview: Shows thumbnail when uploaded
  - **Back of card:**
    - Same styling as front

- **Checkbox:**
  - "I'll bring my insurance card to the appointment"
  - Styling: Standard checkbox, body text

**Navigation:**
- "Back" button: Secondary style (white, gray border)
- "Continue" button: Primary style (brand blue)
- Both buttons: 24px radius, side-by-side (mobile: stacked)

---

### 3.4 Screen 3: What Brings You In?

**Layout:**
- Same card structure
- Progress: "Step 3 of 4"

**Header:**
- H2: "What Brings You In?"
- Body text: "Help us understand your symptoms"

**Form Fields:**

- **Where are your symptoms?** (required)
  - **Interactive Body Diagram**
    - Visual: Front/back view toggle buttons
    - Body outline: Simple line drawing, light gray
    - Interaction: Tap/click to mark location
    - Selected areas: Highlighted in brand blue with checkmark
    - Multiple selections allowed
    - Selected list below diagram:
      - "Shoulder (right) ✓ [Remove]"
      - "Lower back ✓ [Remove]"
    - Mobile: Full-width, touch-optimized
    - Desktop: Centered, max-width 500px

- **How bad is it right now?** (required)
  - **Pain Intensity Slider**
    - Visual: Emoji faces at ends (😊 to 😭)
    - Slider: Horizontal, brand blue track
    - Scale: 0-10 with tick marks
    - Current value display: "Currently: 6/10 (Moderate-Severe)"
    - Styling: Large touch target (48px height on mobile)
    - Real-time feedback: Value updates as user drags

- **When did this start?** (required)
  - Calendar picker: MM/DD/YYYY format
  - Helper text: "(make your best guess)" in lighter gray, italic
  - Checkbox: "Not sure - this is my best guess"
  - Free-text field below (optional):
    - Placeholder: "Tell us more about when this started..."
    - Character limit: 500
    - Auto-expanding textarea

**Decision Point (Backend Logic):**
- IF pain location includes pelvis/groin/lower abdomen
  - Set flag: `TRIGGER_PELVIC_FLOOR = true`
  - (No visual change on this screen)

**Navigation:**
- "Back" and "Schedule Appointment" buttons
- "Schedule Appointment" becomes primary CTA (replaces "Continue")

---

### 3.5 Screen 4: Appointment Confirmed

**Layout:**
- Success screen: Centered card, larger max-width (700px)
- Background: Off-white with subtle success green accent

**Header:**
- Large checkmark icon: Success green (`#62bd2d`), 64px
- H1: "You're Scheduled!"
- Body text: "We're looking forward to seeing you"

**Appointment Details Card:**
- White card, 24px radius, subtle shadow
- Content:
  - **Date:** "Monday, January 6, 2025"
  - **Time:** "2:00 PM - 3:00 PM"
  - **Therapist:** "Dr. Sarah Chen, PT, DPT"
  - **Location:** "ABC Physical Therapy"
  - **Address:** "123 Main St, Suite 200, Raleigh, NC"
- Styling: Clean list, icon bullets, brand blue text for key info

**Confirmation Messages:**
- Email icon + "Confirmation email sent to: user@email.com"
- SMS icon + "SMS reminder sent to: (919) 555-1234"
- Styling: Light gray text, small icons

**Divider:** Horizontal line, accent gray

**What's Next Section:**
- H3: "What's Next?"
- Body text: "48 hours before your appointment, we'll send you a link to complete your health history (~10 minutes)."
- Styling: Light gray background card, rounded corners

**Divider:** Horizontal line

**Pre-Visit Instructions:**
- H3: "📦 Please Bring to Your Appointment:"
- Checklist (unchecked by default):
  - ☐ Photo ID
  - ☐ Insurance card
  - ☐ Doctor's prescription/referral (if you have one)
  - ☐ List of current medications (or bring bottles)
  - ☐ Comfortable, loose-fitting clothing
  - ☐ Shorts or loose pants (for knee/hip/foot treatment)
- Styling: Clean list, generous spacing

**Reminder:**
- "🕐 Please arrive 10 minutes early"
- Styling: Brand blue text, medium weight

**Action Buttons:**
- "Add to Calendar" - Secondary button
- "Print Confirmation" - Secondary button
- Side-by-side, equal width

**Visual Design:**
- Celebration feel: Success green accents
- Clear hierarchy: Most important info (appointment details) most prominent
- Scannable: Icons, bullets, clear sections

---

## 4. Stage 2: Health History

### 4.1 Entry Point: Email Trigger (48 hours before)

**Email Design:**
- Subject: "Prepare for your PT visit - 10 minutes"
- Clean, professional email template
- Brand colors: Brand blue header, off-white body
- Content:
  - Greeting: "Hi [First Name],"
  - Context: "You're scheduled for PT on [Date] at [Time]."
  - CTA: Large button "Complete Health History"
  - Escape hatch: "Can't finish it all? No problem - save your progress and come back anytime."
- Link: Unique patient URL with pre-filled data

---

### 4.2 Stage 2 Landing Page

**Layout:**
- Centered card (max-width: 700px)
- Background: Off-white

**Header:**
- H1: "Welcome back, [First Name]!"
- Body text: "Complete your health history before your appointment:"
- Appointment reminder card:
  - Date and time
  - Therapist name
  - Styling: Light gray background, rounded corners

**What We Already Know:**
- Section header: "We already know:"
- Checkmark list:
  - ✓ You have [right shoulder] symptoms (6/10)
  - ✓ Started [onset date]
- Styling: Success green checkmarks, light gray background card

**Sections Overview:**
- H3: "Please complete 4 quick sections:"
- Numbered list with time estimates:
  - 1️⃣ About Your Symptoms (~4 min)
  - 2️⃣ Your Health Background (~3 min)
  - 3️⃣ Safety Check (~2 min)
  - 4️⃣ Your Goals (~2 min)
- Styling: Large emoji numbers, clear time estimates

**CTA:**
- Primary button: "Get Started"
- Full width, brand blue

**Info Note:**
- ℹ️ Icon + "Your progress saves automatically. You can exit and return anytime."
- Styling: Light blue background, rounded corners, small text

---

### 4.3 Tab Navigation System

**Desktop Layout:**
- Horizontal tab bar at top
- Progress indicator: "Progress: 2 of 4 tabs complete ✓" with progress bar (75% filled)
- Tabs:
  - "About Your Symptoms" | ✓ (Complete - green checkmark)
  - "Your Health Background" | ✓ (Complete - green checkmark)
  - "Safety Check" | ● (Active - filled circle, brand blue)
  - "Your Goals" | ○ (Not started - empty circle, light gray)
  - "Specialized Care" | ○ (Conditional - only appears if triggered)

**Tab States:**
- **Complete (✓)**: Green checkmark, light gray background, clickable to review
- **Active (●)**: Brand blue background, white text, filled circle
- **Not Started (○)**: Empty circle, light gray, clickable
- **Partially Complete**: Half-filled circle, yellow/orange

**Mobile Layout:**
- Vertical accordion stack
- Progress: "Progress: 2 of 4 complete" at top
- Exit button: [x] in top right
- Each tab:
  - Collapsed: Shows title, status, time estimate
  - Expanded: Shows full content
  - Tap to expand/collapse
  - Smooth animation (300ms)

**Tab Content Area:**
- Below tab bar (desktop) or in accordion (mobile)
- White card background
- 32px padding
- Scrollable content
- Auto-save indicator: "✓ Saved 2 seconds ago" (bottom right, subtle)

---

### 4.4 Tab 1: About Your Symptoms

**Tab Header:**
- Title: "About Your Symptoms"
- Time estimate: "(~4 min)"
- Status: Active/Complete indicator

**Section 1: Symptom Intensity** (PRIMARY - most salient)

**Header:** "Symptom Intensity"
- Divider: Horizontal line, accent gray

**Current symptom level:** (required)
- Label: "Current symptom level: *required"
- Pain slider: Same as Stage 1 Screen 3
- Display: "Currently: 5/10"

**Worst in past week:**
- Same slider component
- Display: "Worst: 8/10"

**Best in past week:**
- Same slider component
- Display: "Best: 2/10"

**Section 2: Symptom Description** (SECONDARY)

**Header:** "Symptom Description"
- Divider

**How would you describe your symptoms?** (select all)
- Checkbox grid (2 columns desktop, 1 column mobile):
  - ☑ Sharp pain
  - ☐ Dull ache
  - ☐ Burning
  - ☑ Radiating to other areas
  - ☐ Numbness/tingling
  - ☐ Stiffness
  - ☐ Weakness
  - ☐ Swelling
- Styling: Large touch targets, clear labels

**Conditional Question (IF "Radiating" selected):**
- Inline card appears (smooth slide-in, 300ms)
- Yellow/light blue background
- Header: "⚠️ You selected: 'Radiating to other areas'"
- Question: "Where does the pain spread to?"
- Text input: Full width, placeholder text
- Styling: Rounded corners, subtle border

**Section 3: Symptom Pattern**

**Header:** "Symptom Pattern"
- Divider

**Is the symptom...?**
- Radio buttons:
  - ⦿ Localized (stays in one spot)
  - ○ Radiating (spreads to other areas)
- Styling: Large touch targets, clear labels

**Section 4: Symptom Behavior**

**Header:** "Symptom Behavior"
- Divider

**When is your symptom worse?** (select all)
- Checkbox grid:
  - ☐ Morning (when I wake up)
  - ☑ After activity
  - ☐ Evening
  - ☐ During rest
  - ☑ Night (wakes me from sleep)
  - ☐ No pattern

**Is the symptom...?**
- Radio buttons:
  - ○ Constant (always there)
  - ⦿ Intermittent (comes and goes)

**Does movement...?**
- Radio buttons:
  - ○ Make it better
  - ⦿ Make it worse
  - ○ No effect

**Section 5: What Makes It Worse/Better**

**Header:** "What Makes It Worse/Better"
- Divider

**What makes it worse?** (select all)
- Checkbox grid:
  - ☐ Movement/activity
  - ☑ Reaching overhead
  - ☐ Sitting
  - ☐ Bending forward
  - ☐ Standing
  - ☐ Lifting
  - ☑ Lying on affected side
  - ☐ Other: [text input]

**What makes it better?** (select all)
- Checkbox grid:
  - ☑ Rest
  - ☑ Ice
  - ☐ Heat
  - ☐ Movement/stretching
  - ☑ Pain medication
  - ☐ Specific positions
  - ☐ Other: [text input]

**Section 6: Activity Tolerance** (CLINICAL - embedded)

**Header:** "Activity Tolerance"
- Info icon: "ℹ️ These questions help us determine treatment intensity"
- Divider

**How long can you do activities before symptoms start?**
- Dropdown:
  - Less than 5 minutes
  - 5-15 minutes
  - 15-30 minutes ✓ (selected)
  - 30-60 minutes
  - 1-2 hours
  - 2+ hours
- Styling: 24px radius, brand blue border on focus

**Once symptoms start, how long do they last?**
- Dropdown:
  - Less than 15 minutes
  - 15-30 minutes
  - 30-60 minutes ✓ (selected)
  - 1-4 hours
  - 4+ hours
  - All day

**Auto-save indicator:**
- Bottom right: "✓ Saved 2 seconds ago"
- Styling: Small text, success green, subtle

**Navigation:**
- "← Back to Tabs" link (top left)
- "Save & Continue to Health Background" button (bottom, full width, primary)

---

### 4.5 Tab 2: Your Health Background

**Tab Header:**
- Title: "Your Health Background"
- Time estimate: "(~3 min)"

**Section 1: Current Medical Conditions** (PRIMARY)

**Header:** "Current Medical Conditions"
- Subheader: "Do you have any of these conditions? (select all)"
- Divider

**System-Based Grouping:**
- Visual: Icons next to each system category
- Grid layout: 2 columns desktop, 1 column mobile

**Heart & Circulation** ❤️
- Checkbox grid:
  - ☐ High blood pressure
  - ☐ Heart disease
  - ☐ Pacemaker
  - ☐ Blood clots (DVT)
  - ☑ Blood thinners ← SELECTED

**Bones & Joints** 🦴
- Checkbox grid:
  - ☑ Arthritis
  - ☐ Osteoporosis
  - ☐ Previous fractures

**Metabolic** 🍬
- Checkbox grid:
  - ☐ Diabetes

**Breathing** 🫁
- Checkbox grid:
  - ☐ Asthma
  - ☐ COPD

**Neurological** 🧠
- Checkbox grid:
  - ☐ Stroke history
  - ☑ Migraines/headaches

**Other** 🎗️
- Checkbox grid:
  - ☐ Cancer (current/past)
  - ☐ Autoimmune disease
  - ☐ None of the above

**Conditional Requirement (IF diabetes, blood thinners, cancer, pacemaker checked):**

**Medications Section:**
- Inline card appears (yellow highlight)
- Header: "⚠️ You selected: [Condition]"
- Subheader: "Please list your medications (required)"
- Smart type-ahead search:
  - Input field with dropdown suggestions
  - Placeholder: "Start typing to search or select from list"
  - Example: "Warfarin" appears in dropdown
- Added medications list:
  - "• Warfarin 5mg [Remove]"
  - "• Ibuprofen 200mg [Remove]"
  - Styling: List with remove buttons, rounded corners
- "+ Add another medication" button
- OR checkbox: "☐ I'll bring my medication bottles to the appointment"
- Validation: Red border if required but empty

**Section 2: Previous Treatment** (SECONDARY)

**Header:** "Previous Treatment"
- Divider

**Have you had physical therapy before?**
- Radio buttons: ⦿ Yes | ○ No
- Conditional text field (IF Yes):
  - "When and for what condition?"
  - Text input with placeholder

**Have you had surgery related to this problem?**
- Radio buttons: ○ Yes | ⦿ No
- Conditional text field (IF Yes):
  - "What/when?"
  - Text input

**Section 3: Imaging/Tests** (TERTIARY)

**Header:** "Imaging/Tests"
- Divider

**Have you had any imaging or tests for this?** (select all)
- Checkbox grid:
  - ☑ X-ray
  - ☐ MRI
  - ☐ CT scan
  - ☐ Ultrasound
  - ☐ EMG/Nerve test
  - ☐ Blood work
  - ☐ None yet

**Auto-save indicator:**
- "✓ Saved 1 second ago"

**Navigation:**
- "← Back" link
- "Save & Continue to Safety Check" button

---

### 4.6 Tab 3: Safety Check

**Tab Header:**
- Title: "Safety Check"
- Time estimate: "(~2 min)"
- Info note: "ℹ️ These questions help us ensure PT is safe for you"

**Section A: Medical Screening** (10 red flags)

**Header:** "Medical Screening"
- Subheader: "In the past 6 months, have you experienced:"
- Divider

**Layout:**
- Simple Y/N grid (single column, large touch targets)
- Each question:
  - Question text (body large)
  - Radio buttons: ○ Yes | ⦿ No
  - Generous spacing (24px between questions)

**Questions:**
1. Unexplained weight loss (>10 lbs)?
2. Night sweats or fevers without obvious cause?
3. Changes in bowel or bladder control?
4. Pain that wakes you from sleep (not rolling over)?
5. Recent infection requiring antibiotics?
6. Falls or balance problems?
7. Cancer diagnosis (current or past)?
   - Conditional field (IF Yes):
     - "Please briefly describe:"
     - Text inputs: "Type:" and "When diagnosed:"
     - Inline card, yellow background
8. Steroid use (>2 weeks in past year)?
9. Numbness in groin/buttocks ("saddle area")?
10. Progressive leg weakness or control loss?

**Section B: How You're Feeling** (PHQ-2 + GAD-2)

**Header:** "How You're Feeling"
- Subheader: "Over the past 2 weeks..." (normalizing, non-clinical tone)
- Divider

**Layout:**
- 4 questions, same response scale
- Horizontal radio buttons:
  - Not at all | Several days | More than half | Nearly every day

**PHQ-2 (Depression Screening):**
1. Little interest or pleasure in doing things?
   - Selected: "More than half the days" (●)
2. Feeling down, depressed, or hopeless?
   - Selected: "More than half the days" (●)

**Scoring Logic (Backend, not shown):**
- PHQ-2 Score = 2 + 2 = 4
- Threshold = 3
- IF Score ≥ 3 → Trigger PHQ-9

**PHQ-9 Accordion (IF triggered):**
- Smooth expansion animation (300ms)
- Inline card appears:
  - Header: "📋 Based on your responses, a few more questions will help us support your well-being."
  - Subheader: "(7 questions, ~2 minutes)"
  - Buttons:
    - "Continue Mental Health Screening" (Primary)
    - "Skip - I'll discuss with therapist" (Secondary)
- IF user clicks "Continue":
  - 7 additional questions expand
  - Same response scale
  - Questions 3-9 of PHQ-9
- IF user clicks "Skip":
  - Accordion collapses
  - Backend flags: PHQ-2 positive but PHQ-9 declined

**GAD-2 (Anxiety Screening):**
3. Feeling nervous, anxious, or on edge?
   - Selected: "Several days" (●)
4. Unable to stop or control worrying?
   - Selected: "Not at all" (○)

**Scoring Logic:**
- GAD-2 Score = 1 + 0 = 1
- Threshold = 3
- Score < 3 → Do NOT trigger GAD-7
- (No expansion - threshold not met)

**Section C: Fear & Beliefs** (Yellow flags)

**Header:** "Fear & Beliefs"
- Subheader: "Regarding your current symptoms:"
- Divider

**Layout:**
- 5-point scale (Strongly disagree → Strongly agree)
- Horizontal scale with labels

**Questions:**
1. Physical activity might harm me
   - Scale: [Strongly disagree] ── [Disagree] ── [Neutral] ── [Agree] ── [Strongly agree]
   - Selected: Agree (●)
2. I shouldn't do activities that might make pain worse
   - Same scale
   - Selected: Strongly agree (●)
3. My pain was caused by my work or accident at work
   - Same scale
   - Selected: Disagree (●)

**Auto-save indicator:**
- "✓ Saved just now"

**Navigation:**
- "← Back" link
- "Save & Continue to Goals" button

---

### 4.7 Tab 4: Your Goals

**Tab Header:**
- Title: "Your Goals"
- Time estimate: "(~2 min)"

**Section 1: Functional Goals** (PRIMARY)

**Header:** "Functional Goals"
- Divider

**What do you want to be able to do again?** (required)
- Large textarea (3-5 sentences)
- Placeholder: "Example: Play with grandkids, return to running, garden without pain, get back to work..."
- Character count: "247/500" (bottom right)
- Styling: 24px radius, subtle border, 16px padding
- Validation: Red border if empty on submit

**Section 2: Additional Information** (SECONDARY)

**Header:** "Additional Information"
- Divider

**Anything else we should know?** (optional)
- Textarea (same styling as above)
- Placeholder: "Other concerns, questions, or information that would help us prepare"
- Character count: "152/500"
- "(optional)" label in light gray

**Section 3: Pre-Visit Reminder** (TERTIARY)

**Header:** "Pre-Visit Reminder"
- Expandable accordion: "▼ What to bring to your appointment (click to expand)"
- When expanded:
  - Checklist:
    - ✓ Photo ID
    - ✓ Insurance card
    - ✓ Doctor's prescription/referral (if applicable)
    - ✓ List of medications (or bring bottles)
    - ✓ Comfortable, loose-fitting clothing
    - ✓ Shorts (for knee/hip/foot treatment)
  - "🕐 Please arrive 10 minutes early"
  - Styling: Light gray background, rounded corners

**Auto-save indicator:**
- "✓ Saved 3 seconds ago"

**Navigation:**
- "← Back" link
- Conditional button:
  - IF Tab 5 triggered: "Continue to Specialized Care"
  - IF no Tab 5: "Review & Submit"

---

### 4.8 Tab 5: Specialized Care (Conditional)

**Tab Visibility:**
- Only appears if ANY trigger is true:
  - `TRIGGER_LYMPHEDEMA` (cancer history)
  - `TRIGGER_PELVIC_FLOOR` (pelvic/groin pain)
  - `AGE_65_PLUS` (Medicare screening)

**Tab Header:**
- Title: "Specialized Care"
- Time estimate: "(~8 min)" (variable based on modules)
- Info note: "ℹ️ Based on your responses, these additional questions help us provide specialized care."

**Layout:**
- Multiple modules stack vertically (if multiple triggered)
- Each module in collapsible accordion
- User can complete in any order

**Module A: Cancer Treatment History** (IF cancer = Yes)

**Accordion Header:**
- "▼ Cancer Treatment History (4 minutes)"
- Status indicator: Complete/In Progress

**Content (when expanded):**
- **What type of cancer?** (required)
  - Text input

- **When were you diagnosed?**
  - Month dropdown + Year dropdown

- **What treatments have you received?** (select all)
  - Checkbox grid:
    - ☑ Surgery
    - ☑ Chemotherapy
    - ☑ Radiation therapy
    - ☐ Immunotherapy
    - ☐ Hormone therapy
    - ☐ Still in treatment

- **Were lymph nodes removed during surgery?**
  - Radio: ⦿ Yes | ○ No
  - Conditional (IF Yes):
    - "Which area and how many?"
    - Text input

- **Do you have swelling in any arm or leg?**
  - Radio: ⦿ Yes | ○ No
  - Conditional (IF Yes):
    - "Which limb(s)?" (select all)
    - Checkbox grid: Right arm, Left arm, Right leg, Left leg
    - "When did swelling start?"
    - Text input

- **Do you wear compression garments?**
  - Radio: ⦿ Yes | ○ No
  - Conditional (IF Yes):
    - "What type and size?"
    - Text input

- **Have you had PT for lymphedema before?**
  - Radio: ○ Yes | ⦿ No

- **Have you had infections in the affected limb?**
  - Radio: ⦿ Yes | ○ No
  - Conditional (IF Yes):
    - "How many times and when was the last one?"
    - Text input

**Module B: Pelvic Floor Screening** (IF pelvic/back pain)

**Accordion Header:**
- "▶ Pelvic Floor Screening (2 minutes)" [COLLAPSED]
- Status: Not started

**Content (when expanded):**
- Header: "Pelvic Floor Screening"
- Subheader: "Common with back pain - helps determine if specialized care is needed"

- **Do you experience any of these?** (select all)
  - Checkbox grid:
    - ☐ Urinary urgency (sudden strong urge)
    - ☐ Urinary frequency (>8 times/day)
    - ☑ Leaking with cough/sneeze/exercise
    - ☐ Difficulty emptying bladder
    - ☐ Constipation or straining
    - ☐ Pelvic pain or pressure
    - ☐ Pain with intercourse
    - ☐ Feeling of bulge/"something coming down"
    - ☐ None of the above

- **Conditional Follow-up (IF any checked):**
  - Inline card: "⚠️ You selected: [condition]"
  - "Would you be interested in discussing pelvic floor physical therapy?"
  - Radio: ⦿ Yes | ○ No | ○ Not sure

**Module C: Medicare Screening** (IF age ≥65)

**Accordion Header:**
- "▶ Medicare Screening (3 minutes)" [COLLAPSED]

**Content (when expanded):**
- Header: "Medicare Screening"
- Subheader: "Required for Medicare patients (age 65+)"

**Sub-Accordion 1: Daily Life & Resources** (SDOH - 11 questions)
- "▼ Daily Life & Resources (11 questions)"
- When expanded:
  - Header: "Help us connect you with resources"
  - 11 questions with radio buttons
  - Questions cover: transportation, food, housing, utilities, medications, loneliness, safety, literacy, work status, caregiving, childcare
  - Response options vary by question

**Sub-Accordion 2: Safety Screening** (Elder abuse - 3 questions)
- "▶ Safety Screening (3 questions)" [COLLAPSED]
- When expanded: 3 questions about safety

**Sub-Accordion 3: Fall Risk** (3 questions)
- "▶ Fall Risk (3 questions)" [COLLAPSED]
- When expanded: 3 questions about falls

**Auto-save indicator:**
- "✓ All sections saved"

**Navigation:**
- "← Back to Goals" link
- "Save & Continue to Final Review" button

---

## 5. Final Consent & Submission

### 5.1 Review & Submit Screen

**Layout:**
- Centered card (max-width: 700px)
- Success-oriented design

**Header:**
- Large checkmark: Success green, 64px
- H1: "Great work! Your health history is complete."

**Progress Summary:**
- List of completed tabs:
  - ✓ About Your Symptoms
  - ✓ Your Health Background
  - ✓ Safety Check
  - ✓ Your Goals
  - ✓ Specialized Care (if applicable)
- Styling: Success green checkmarks, clean list

**Divider:** Horizontal line

**Pre-Visit Checklist:**
- Header: "📦 What to bring to your appointment:"
- Unchecked checklist (same as Stage 1 confirmation)
- Styling: Clean list, generous spacing

**Reminder:**
- "🕐 Arrive 10 minutes early"
- Brand blue text

**Divider:** Horizontal line

**Required Consents:**
- Header: "Required Consents:"

- **HIPAA Privacy Policy:**
  - Checkbox: ☑ "I have read and agree to the HIPAA Privacy Policy"
  - Link: "[View Policy]" (brand blue, underlined)
  - Validation: Red border if unchecked on submit attempt
  - Error message: "⚠️ Please accept HIPAA policy" (inline, red text)

- **Optional Consents:**
  - Checkbox: ☑ "I consent to session recording (audio/video) to improve documentation accuracy. Recordings are confidential and deleted after documentation."
  - Checkbox: ☑ "I understand I may complete additional paperwork at my appointment"

**Validation Logic:**
- IF HIPAA consent = unchecked:
  - Submit button DISABLED (grayed out)
  - Inline error: "⚠️ Please accept HIPAA policy"
  - Red highlight around checkbox

**Navigation:**
- "← Review My Answers" link (top left)
- "Submit Health History" button:
  - ENABLED: Brand blue, white text, full width
  - DISABLED: Light gray, gray text, reduced opacity

---

### 5.2 Soft-Required Modal (IF applicable)

**Trigger:**
- User clicks "Submit Health History"
- Backend checks for soft-required fields
- IF incomplete → Show modal

**Modal Design:**
- Centered overlay (dark background, 40% opacity)
- White card, 24px radius, max-width 500px
- Header: "📋 Almost Complete!"
- Body text: "A few quick questions will help your therapist prepare better:"
- List of incomplete fields:
  - • When did symptoms worsen? (Tab 1)
  - • Have you had imaging? (Tab 2)
  - • Additional context (Tab 4)
- Note: "These take about 2 minutes total."
- Buttons:
  - "Complete These Questions" (Primary - brand blue)
  - "Skip - Submit Anyway" (Secondary - white, gray border)
- Styling: Clean, non-intimidating, helpful tone

**User Actions:**
- IF "Complete": Navigate to highlighted fields in tabs
- IF "Skip": Submit with gaps flagged (PT reviews in-person)

---

### 5.3 Success Confirmation Screen

**Layout:**
- Centered card (max-width: 700px)
- Celebration design: Success green accents

**Header:**
- Large checkmark: Success green, 64px
- H1: "Thank You! Your Health History is Complete"

**Confirmation Details Card:**
- White card, 24px radius, subtle shadow
- Content:
  - Appointment date and time
  - Therapist name
  - Location and address
- Styling: Clean list, icon bullets

**Divider:** Horizontal line

**Confirmation Message:**
- Email icon + "Confirmation sent to: user@email.com"
- Light gray text, small icons

**What Happens Next:**
- Header: "What happens next:"
- Numbered list:
  1. Your therapist will review your information
  2. We'll send you a reminder 24 hours before
  3. Bring your ID, insurance card, and medications
- Styling: Clean list, brand blue numbers

**Divider:** Horizontal line

**Need to Make Changes?**
- Body text: "Call us at (919) 555-1234 or reply to the confirmation email."
- Styling: Light gray text

**Action Buttons:**
- "Add to Calendar" (Secondary)
- "Print Confirmation" (Secondary)
- "Close" (Tertiary - text link)
- Side-by-side, equal width

**Visual Design:**
- Positive, reassuring tone
- Clear next steps
- Professional completion feel

---

## 6. Error States & Edge Cases

### 6.1 Validation Errors

**Inline Validation:**
- Trigger: Field loses focus (blur event)
- Visual: Yellow highlight around field
- Error message: Red text, 14px, below field
- Icon: ⚠️ Alert icon next to error message
- Example: "Please enter a valid email address"

**Blocking Validation:**
- Trigger: Submit attempt
- Visual: Red border around incomplete required fields
- Error banner at top:
  - "⚠️ Almost there! Please complete 2 required sections:"
  - List of incomplete sections with links
  - "Review & Complete" button
- When clicked: Scrolls to first incomplete field, highlights in yellow

**Field-Level Errors:**
- Required field empty: Red border, asterisk turns red
- Invalid format: Red border, specific error message
- Character limit exceeded: Red text, "Maximum 500 characters"

---

### 6.2 Abandonment Recovery

**24-Hour Reminder Email:**
- Subject: "Complete your health history - 6 minutes left"
- Design: Clean, professional email template
- Content:
  - Positive framing: "You've completed your pain assessment ✓"
  - Remaining sections: "Just 3 quick sections left (~6 minutes):"
  - List of incomplete tabs
  - Large CTA button: "Resume Health History"
  - Escape hatch: "Can't finish now? That's okay - your therapist will cover it during your visit."
- Link: Takes user directly to first incomplete tab

**Resume Flow:**
- User lands on incomplete tab
- Tabs 1-2 marked complete (green checkmarks)
- Tab 3 active (brand blue)
- Progress indicator: "2 of 4 tabs complete"
- Auto-save indicator shows last save time

---

### 6.3 Session Timeout

**Warning Modal (25 minutes inactivity):**
- Overlay: Dark background, 40% opacity
- White card, 24px radius
- Header: "⏰ Still there?"
- Body: "You've been inactive for 25 minutes. Your progress is saved, but you'll be logged out in 5 minutes for security."
- Buttons:
  - "I'm Still Here - Extend Session" (Primary)
  - "Save & Exit" (Secondary)
- Styling: Helpful, non-alarming tone

**Session Expired Screen:**
- Centered card
- Header: "Session Expired"
- Body: "✓ Your progress has been saved."
- Message: "We've sent a link to user@email.com to resume where you left off."
- Buttons:
  - "Send Resume Link Again" (Secondary)
  - "Close" (Tertiary)
- Styling: Reassuring, clear next steps

---

### 6.4 Missing Required Fields on Submit

**Validation Error Banner:**
- Top of page, red background, white text
- Header: "⚠️ 2 Required Sections Incomplete"
- List:
  - • Tab 1 - Symptoms: Current symptom level
  - • Tab 4 - Goals: Functional goals
- Button: "Review & Complete"
- Styling: Prominent but not alarming

**Review Flow:**
- Clicking "Review & Complete" scrolls to first incomplete tab
- Tab highlighted in yellow
- Field highlighted in yellow with red border
- Inline hint: "← Please move slider" or "← Please enter text"

---

### 6.5 Branching Confusion Prevention

**Transparent Triggers:**
- Before expansion: Inline message appears
- Message: "Based on your responses, a few more questions will help us support your well-being (7 questions, ~2 minutes)"
- Visual: Light blue/yellow background card
- Buttons: "Continue" | "Skip - I'll discuss with therapist"
- Smooth animation: 300ms slide-in

**Tab 5 Appearance:**
- Tab appears with explanation
- Inline message: "Because you indicated cancer history, these questions help us provide lymphedema care if needed (9 questions, ~4 min)"
- Visual: Light blue background, rounded corners
- Not silent - clear communication

---

## 7. Mobile-Specific Design

### 7.1 Navigation Patterns

**Mobile (<767px):**
- Vertical accordion stack (not horizontal tabs)
- Each tab: Collapsible section
- Tap to expand/collapse
- Smooth animation: 300ms
- Only one section expanded at a time

**Tablet (768-1023px):**
- Horizontal tabs (if space allows)
- Stacked content below
- Touch-optimized targets (minimum 44px height)

**Desktop (≥1024px):**
- Horizontal tabs
- Full content visible
- Hover states on interactive elements

---

### 7.2 Touch Optimization

**Input Fields:**
- Minimum height: 44px (Apple HIG standard)
- Generous padding: 16px
- Large touch targets for checkboxes/radios: 44px × 44px
- Sliders: 48px height for easy dragging

**Buttons:**
- Minimum height: 48px
- Full width on mobile (stacked if multiple)
- Generous spacing between buttons: 16px

**Body Diagram:**
- Full-width on mobile
- Large touch areas
- Zoom capability for precision
- Clear visual feedback on tap

---

### 7.3 Mobile-Specific Components

**Progress Indicator:**
- Top of screen, sticky
- "Progress: 2 of 4 complete" with progress bar
- Exit button: [x] in top right
- Compact, non-intrusive

**Auto-Save Indicator:**
- Bottom right, fixed position
- Small, subtle: "✓ Saved 2s ago"
- Success green, 12px text
- Fades after 3 seconds

**Keyboard Handling:**
- Input fields: Appropriate keyboard type (numeric for phone, email for email)
- "Next" button on keyboard advances to next field
- "Done" on last field closes keyboard
- Form scrolls to keep active field visible

---

## 8. Accessibility Requirements

### 8.1 Visual Accessibility

**Color Contrast:**
- Text on background: WCAG AA minimum (4.5:1)
- Large text: WCAG AA minimum (3:1)
- Interactive elements: Clear focus states
- Error states: Not color-only (include icons/text)

**Text Sizing:**
- Minimum body text: 16px (prevents zoom on iOS)
- Scalable: Supports browser zoom up to 200%
- Line height: 1.5× for readability

---

### 8.2 Keyboard Navigation

**Tab Order:**
- Logical flow: Top to bottom, left to right
- All interactive elements accessible via keyboard
- Skip links for main content
- Focus indicators: 2px blue border, high contrast

**Keyboard Shortcuts:**
- Enter: Submit form/advance
- Escape: Close modals
- Tab: Next field
- Shift+Tab: Previous field

---

### 8.3 Screen Reader Support

**Semantic HTML:**
- Proper form labels
- ARIA labels for icons
- ARIA live regions for dynamic content
- Error announcements
- Progress announcements

**Alt Text:**
- All images: Descriptive alt text
- Decorative images: Empty alt text
- Icons: ARIA labels or hidden text

---

## 9. Success Metrics & Design Validation

### 9.1 Completion Metrics

**Target Completion Rates:**
- Stage 1 (Booking): >95% completion
- Stage 2 Tab 1 (Symptoms): >90% completion
- Stage 2 Tab 2 (Health): >85% completion
- Stage 2 Tab 3 (Safety): >80% completion
- Stage 2 Tab 4 (Goals): >85% completion
- Stage 2 Tab 5 (Specialized): >60% completion (conditional)

**Time Metrics:**
- Stage 1: Average 3 minutes (target)
- Stage 2: Average 12 minutes (target, variable 8-25 min)
- Per tab: Actual vs. estimated time tracking

---

### 9.2 Abandonment Tracking

**Abandonment Points:**
- Track where users exit
- Target: <30% abandon at Tab 3 (Safety Check)
- If >30%: Redesign screening questions (less aggressive)

**Recovery Rate:**
- 24-hour reminder email: Track click-through rate
- Resume completion: Track % who complete after reminder

---

### 9.3 User Experience Metrics

**Soft-Required Recovery:**
- Modal prompt: Track % who complete after prompt
- Target: >20% recovery rate
- If <20%: Remove prompt (not effective)

**Mobile vs. Desktop:**
- Completion rate difference: Target <10%
- If >10%: Improve mobile UX

**Branching Surprise Rate:**
- User feedback: "How many more questions?" complaints
- Target: <5% of users express confusion
- If >5%: Improve transparency of conditional logic

---

### 9.4 Design Validation Checklist

**Before Launch:**
- [ ] All screens match design system colors/typography
- [ ] All interactive elements have hover/focus states
- [ ] All error states are clearly communicated
- [ ] Mobile layout tested on iOS and Android
- [ ] Keyboard navigation works for all fields
- [ ] Screen reader tested with VoiceOver/NVDA
- [ ] Color contrast meets WCAG AA
- [ ] All conditional logic has clear explanations
- [ ] Progress indicators are accurate
- [ ] Auto-save works reliably
- [ ] Form validation is helpful, not frustrating

---

## 10. Design Deliverables

### 10.1 Required Assets

**Design Files:**
- Figma/Sketch file with all screens
- Component library (buttons, inputs, cards, etc.)
- Style guide (colors, typography, spacing)
- Icon set (if custom icons needed)

**Specifications:**
- Screen-by-screen design specs
- Component states (default, hover, active, disabled, error)
- Spacing measurements (exact pixel values)
- Breakpoints (mobile, tablet, desktop)

**Prototypes:**
- Interactive prototype (Figma/Framer)
- User flow demonstration
- Animation specifications (timing, easing)

---

### 10.2 Design Review Process

**Stakeholder Review:**
- Liza & Susan: Review for clinical accuracy
- Design team: Review for consistency
- Accessibility audit: WCAG compliance check

**Iteration:**
- Incorporate feedback
- Update design system if needed
- Re-test with stakeholders
- Final approval before development

---

## Appendix A: Design System Reference

### A.1 Color Palette

```
Primary Backgrounds:
- Off-White: #FFFFFC
- Light Background: #F8F8F8
- Accent Gray: #EAE5E3

Brand & Status:
- Brand Primary: #333f91
- Success: #62bd2d
- Warning: #ff9e0b
- Alert: #e1516c
```

### A.2 Typography Scale

```
H1: 48px / Bold / Avenir
H2: 36px / Bold / Avenir
H3: 30px / Semibold / Avenir
Body Large: 18px / Regular / Avenir
Body: 16px / Regular / Avenir
Body Small: 14px / Regular / Avenir
```

### A.3 Spacing System

```
Base unit: 8px
Common: 8px, 16px, 24px, 32px, 48px
Card padding: 32px
Border radius: 24px
```

---

## Appendix B: Terminology Reference

### B.1 Key Terms

**"Symptoms" not "Pain":**
- Use "symptoms" throughout form
- Only use "pain" in pain intensity scale (0-10)
- Rationale: Psychological consideration - doesn't prime patient

**"Make your best guess":**
- Always include for onset date
- Reduces anxiety about exact dates
- Supports chronic/insidious conditions

**SINS Framework:**
- S: Severity/Symptoms
- I: Irritability
- N: Nature
- S: Stage/Chronicity

---

## Document Status

**Version:** 1.0  
**Last Updated:** January 2025  
**Next Review:** After stakeholder feedback  
**Status:** Ready for design implementation

---

**End of PRD**

