# PT Intake Form

A comprehensive two-stage Physical Therapy intake form system built with Next.js 14, TypeScript, and Tailwind CSS.

## Features

### Stage 1: Appointment Booking (3 minutes)
- Contact Information
- Insurance Information
- Symptoms Assessment
- Appointment Confirmation

### Stage 2: Health History (8-25 minutes)
- Tab 1: About Your Symptoms (SINS framework, pain behavior, activity tolerance)
- Tab 2: Your Health Background (medical conditions, medications, prior treatment)
- Tab 3: Safety Check (red flags, PHQ-2/GAD-2, fear-avoidance)
- Tab 4: Your Goals (functional goals, additional information)
- Tab 5: Specialized Care (conditional - lymphedema, pelvic floor, Medicare screening)

## Design System

Uses the **Cairos Design System**:
- Colors: Brand primary (#333f91), Success (#62bd2d), Warning (#ff9e0b), Alert (#e1516c)
- Typography: Avenir font family
- Spacing: 8px base unit, 24px border radius
- Components: Consistent button, input, and card styles

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
/
├── app/
│   ├── booking/          # Stage 1: Appointment Booking
│   │   ├── contact/
│   │   ├── insurance/
│   │   ├── symptoms/
│   │   └── confirmation/
│   ├── health-history/   # Stage 2: Health History
│   │   ├── tab1/         # About Your Symptoms
│   │   ├── tab2/         # Your Health Background
│   │   ├── tab3/         # Safety Check
│   │   └── tab4/         # Your Goals
│   ├── globals.css       # Global styles & design system
│   ├── layout.tsx        # Root layout
│   └── page.tsx          # Landing page
├── components/           # Reusable components
│   ├── FormField.tsx
│   ├── ProgressIndicator.tsx
│   └── TabNavigation.tsx
└── PRD_Intake_Form_Design.md  # Complete design specifications
```

## Key Features

- **Progressive Disclosure**: Conditional questions appear based on user responses
- **Auto-save**: Form data saves every 30 seconds
- **Validation**: Real-time and on-submit validation
- **Responsive**: Mobile-first design with desktop optimization
- **Accessibility**: WCAG AA compliant, keyboard navigation, screen reader support

## Data Storage

Currently uses `sessionStorage` for form data persistence. In production, this should be replaced with:
- Backend API integration
- Database storage
- EMR system integration

## Next Steps

1. Complete Tab 3 (Safety Check) with PHQ-9/GAD-7 branching
2. Complete Tab 4 (Goals)
3. Implement Tab 5 (Specialized Care) with conditional modules
4. Add final submission screen with HIPAA consent
5. Integrate with backend API
6. Add EMR data transfer

## License

Private - Internal use only

