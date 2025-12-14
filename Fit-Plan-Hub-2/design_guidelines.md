# FitPlanHub Design Guidelines

## Design Approach
**Reference-Based Approach** drawing from fitness industry leaders (Peloton, ClassPass, Nike Training Club) with social platform elements (Instagram card layouts). Fitness platforms compete on visual appeal and aspirational presentation while maintaining functional clarity.

## Core Design Principles
- **Aspirational yet accessible**: Professional fitness aesthetic that motivates action
- **Content-first hierarchy**: Plans and trainers take visual priority
- **Clear role distinction**: Separate visual identities for trainer/user experiences
- **Trust through transparency**: Prominent trainer credentials and social proof

## Typography
- **Headings**: Bold, athletic sans-serif (Inter, Manrope, or DM Sans) - weight 700-800
- **Body**: Clean readable sans-serif - weight 400-500
- **Accent text**: Semi-bold for prices, stats, CTAs - weight 600
- **Scale**: Hero titles (text-5xl/6xl), Section headers (text-3xl/4xl), Card titles (text-xl), Body (text-base)

## Layout System
**Spacing Units**: Consistently use Tailwind units of 3, 4, 6, 8, 12, 16 for padding/margins
- Tight: p-3 to p-4 (card interiors, buttons)
- Standard: p-6 to p-8 (sections, containers)
- Generous: p-12 to p-16 (page sections, landing hero)

**Container Strategy**:
- Full-width sections with inner max-w-7xl for content
- Card grids: max-w-6xl
- Forms and detail content: max-w-2xl

## Component Library

### Navigation
**Header**: Sticky top navigation with logo left, main nav center, auth/profile right. Height: h-16 to h-20. Include role indicator badge for trainers.

### Landing Page Structure
1. **Hero Section** (80vh): Large fitness imagery (energetic workout scene), overlay text with main value proposition, dual CTAs (Browse Plans, Become a Trainer). Use backdrop-blur on button backgrounds.
2. **Featured Plans Grid** (py-16): 3-column grid (lg:grid-cols-3 md:grid-cols-2) of plan cards with trainer avatars
3. **How It Works** (py-20): 3-step process with icons, asymmetric layout alternating image-text
4. **Trainer Spotlight** (py-16): 4-column grid showcasing top trainers with follower counts
5. **Social Proof** (py-12): Stats banner (users, plans, workouts completed) in horizontal layout
6. **CTA Section** (py-20): Split layout - trainer benefits left, user benefits right

### Plan Cards
- Aspect ratio 3:4 with trainer profile image or workout imagery
- Overlay gradient for text readability
- Content: Title (text-lg font-bold), Trainer name with avatar (text-sm), Price (text-2xl font-bold), Duration badge
- Lock icon overlay for non-subscribers
- Hover: subtle lift (transform scale-105 transition)

### Trainer Dashboard
Sidebar layout (w-64 fixed left), main content area with tab navigation:
- Stats overview cards (grid-cols-3): Total Plans, Active Subscribers, Revenue
- Plan management table with inline edit/delete actions
- Create Plan form: Modal or slide-over panel

### User Feed
**Masonry-style grid** or Pinterest-inspired layout:
- Mixed card sizes based on content (some featured larger)
- Filter tabs: All Plans, Following, Subscribed
- Trainer info prominent on each card (avatar, name, follower count)
- Visual badges: "Subscribed", "New", "Popular"

### Plan Details Page
**Two-column split** (lg:grid-cols-5 gap-8):
- Left (col-span-3): Hero image, description, workout breakdown, trainer bio
- Right (col-span-2): Sticky pricing card with subscribe CTA, plan stats, related plans

### Trainer Profile
- **Header banner**: Cover image with trainer photo, name, specialization, follower count, follow/unfollow button
- **Content tabs**: Plans, About, Reviews
- **Plans grid**: 3-column layout of trainer's plans

### Authentication Pages
Centered card (max-w-md) with:
- Large heading and subtext
- Role selection (User/Trainer) as pill toggle buttons
- Form fields with generous spacing (space-y-4)
- Social proof element below form (testimonial or stat)

### Forms & Inputs
- Consistent field height: h-12
- Padding: px-4 py-3
- Label above input with text-sm font-medium
- Error messages: text-sm below field
- Spacing between fields: space-y-4

### Buttons
- Primary CTA: px-6 py-3, rounded-lg, font-semibold
- Secondary: border-2 with same padding
- Icon buttons: w-10 h-10 rounded-full for actions
- Blur backgrounds (backdrop-blur-sm) when over images

### Subscription Flow
Modal overlay with:
1. Plan summary card
2. Simulated payment form (clean, spacious)
3. Success confirmation with confetti or success animation

## Images

### Hero Image
Large, high-energy fitness scene (person training, group class, or athletic action shot). Full-width, 80vh height. Overlay: dark gradient (bottom to top) for text contrast.

### Plan Card Images
Workout-related imagery or trainer action shots. Maintain consistent aspect ratio across grid.

### Trainer Profiles
Professional headshots for avatars (circular, 40px-48px standard), larger profile images for headers.

### Feature Sections
Lifestyle fitness imagery showing app usage, training sessions, or achievement moments.

## Animations
**Minimal and purposeful only**:
- Card hover lifts (subtle scale)
- Button state transitions
- Modal/drawer slide-ins
- Success checkmarks on subscription
- No scroll animations or parallax

## Mobile Responsiveness
- All grids collapse to single column on mobile
- Sticky navigation collapses to hamburger menu
- Hero text scales down (text-3xl on mobile vs text-6xl desktop)
- Sidebar becomes bottom navigation or drawer
- Plan detail switches to single column stack