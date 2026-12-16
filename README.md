# Orange and Blue Media

Business website for Orange and Blue Media, the parent company of MetsXMFanZone.
Sponsorships, partnerships, advertising and press go through here. Fan support stays at metsxmfanzone.com.

## What's here

- `index.html`, `styles.css` - the one-page site (About, Our brands, Partnerships, Media kit, Business contact)
- `assets/` - logo and favicon
- `functions/api/contact.js` - the contact form backend (Cloudflare Pages Function, sends email with Resend)

## Hosting: Cloudflare Pages

1. Cloudflare dashboard > Workers & Pages > Create > Pages > Connect to Git > pick this repo.
2. Build settings: Framework preset **None**, build command **empty**, output directory **/**.
3. Settings > Variables and Secrets, add:
   - `RESEND_API_KEY` (Secret)
   - `CONTACT_TO` - where inquiries go (your Orange and Blue Media email once the domain is set up)
   - `CONTACT_FROM` - a verified Resend sender, e.g. `Orange and Blue Media <noreply@metsxmfanzone.com>`
4. After you buy the domain: Custom domains > add it.

Every push to `main` redeploys the site.
