# BudgetPro.fr Landing Page - Freelances Français

## Design Guidelines

### Design References
- **Stripe.com**: Clean, modern SaaS landing page
- **Alan.com**: French SaaS targeting freelances, modern feel
- **Style**: Modern SaaS, clean, trustworthy, French-friendly

### Color Palette
- Background: #FFFFFF (white) / #F9FAFB (light gray alternating sections)
- Primary: #2563EB (blue)
- Accent: #F97316 (orange tigre - CTAs)
- Success: #22C55E (green - comparatif checkmarks)
- Danger: #EF4444 (red - comparatif X marks)
- Text Primary: #111827
- Text Secondary: #6B7280
- Border: #E5E7EB

### Typography
- Font: Inter (already available via Tailwind)
- H1: 48px/56px bold
- H2: 36px/44px bold
- H3: 24px/32px semibold
- Body: 16px/24px regular
- Small: 14px/20px regular

### Key Component Styles
- CTAs: Orange (#F97316) background, white text, rounded-xl, hover: brighten
- Cards: White bg, subtle shadow, rounded-xl, border gray-100
- Section padding: py-20 (80px)
- Animations: fade-in on scroll via Intersection Observer

### Images to Generate
1. **dashboard-mockup.jpg** - A clean, modern financial dashboard UI showing charts, revenue numbers, and expense tracking for freelancers. Blue and white color scheme. (Style: minimalist, UI mockup)
2. **tiger-mascot.png** - A friendly cartoon tiger mascot wearing glasses, giving a thumbs up, minimal style, suitable as a small accent element (Style: cartoon, minimal)
3. **hero-background-pattern.jpg** - Abstract geometric pattern with soft blue gradients, dots and lines, suitable as a subtle hero background (Style: minimalist, abstract)
4. **freelance-workspace.jpg** - A freelancer working at a clean modern desk with laptop, coffee, and notebook, warm lighting, overhead view (Style: photorealistic)

---

## Development Tasks

1. **Setup** - Update index.html title, create landing page structure
2. **Generate Images** - Create 4 images using ImageCreator
3. **Landing Page** - Single page component with all 8 sections:
   - Hero, Problème, Solution, Social Proof, Comparatif, Pricing, FAQ, Footer CTA
4. **Components** - useIntersectionObserver hook, FAQ accordion
5. **Styling** - Responsive, animations, mobile-first
6. **Lint & Build** - Final check

## File Structure (max 8 files)
1. `src/pages/Index.tsx` - Main landing page (all sections)
2. `src/hooks/useIntersectionObserver.ts` - Scroll animation hook
3. `src/components/landing/HeroSection.tsx` - Hero section
4. `src/components/landing/ProblemSection.tsx` - Problem section
5. `src/components/landing/SolutionSection.tsx` - Solution/features section
6. `src/components/landing/SocialProofSection.tsx` - Testimonials + Comparatif + Pricing
7. `src/components/landing/FAQSection.tsx` - FAQ accordion + Footer CTA
8. `index.html` - Updated title