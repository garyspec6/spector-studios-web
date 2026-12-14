# Membership tier access matrix

Source of truth for product rules. Mirrored in `web/src/lib/membership-plans.ts`.
Industry includes Creator. Creator includes Free. Admins bypass every gate. Members cannot set their own `membership_tier`; admins and the Stripe webhook can.

Prices on `/payment` are placeholders (Creator 25 CAD / month, Industry 99 CAD / month) until live Stripe prices are confirmed.

## Free

Browse and a basic presence.

- Browse the member directory
- Basic directory listing after admin approval (name, role, city)
- Watch training videos and the coming soon catalog (including 1st Assistant Director)
- Blog, resources, and the public workshop pages
- Browse approved equipment rentals and vendor catalogs
- Browse the Funding Finder
- Sign up, edit a personal profile, and join community discussions

Not included: completing modules for points, call sheets, posting gear, jobs, or talent contacts.

## Creator Membership (includes Free)

Working creator tools. Call sheets and hours already used this bar.

- Complete training modules and earn points
- Upload certificates (workshop claims)
- Points ranking on a richer public profile (bio, portfolio, hours, points, when the member chooses to show them)
- Log call sheets and verified hours
- Claim in person workshop attendance
- Post equipment rentals (waiver, then admin approval)
- Save funding listings and see deadline countdowns (email alerts are not sent yet)

## Industry / Company (includes Creator)

Production company tools.

- Post jobs (visible to everyone)
- Access talent contacts in the directory (email and phone only when the member chose to show them)
- Post equipment vendor and company listings (admin approval)
- Featured company listing on the directory

## Enforcement

- UI: friendly upgrade prompts on gated actions
- Data: `member_meets_tier()` plus RLS/RPC (same pattern as `member_can_log_hours`)
- The site stays usable before `tier-access-setup.sql` is run; SQL closes the bypass path
