# GradRight Refinance

A buildless HTML, CSS, and JavaScript website. Open `index.html` directly, or run `python3 -m http.server 5173` and visit http://localhost:5173.

## Structure

- `index.html` — primary entry page
- `refinance.html` — equivalent entry page retained under the original filename
- `global.css` — shared design tokens, foundation, components, and responsive rules
- `styles.css` — compatibility import for the global stylesheet
- `script.js` — loan calculator, carousels, hero stories, and dialog interactions
- `assets/` — all 13 supplied assets
- `original/refinance.html` — unchanged source backup

The original folder was copied and remains untouched. Keep both HTML entry pages synchronized when changing content.

## Design system

Primary purple: `#7028ef`, retained from the supplied page. Shared tokens define typography, spacing, borders, radii, surfaces, and controls in `global.css`. Google Fonts supplies Inter, with system font fallbacks.

## Integration gaps inherited from the source

Booking and WhatsApp controls open an informational dialog until a contact service is supplied. Login targets `/auth`, which is outside this static project. Full case studies are not supplied; their links currently open the same dialog. Social icons are images without destination links. Marketing claims and testimonials are preserved from the source and were not independently verified.

## Verification

JavaScript syntax and all local asset references checked. Browser verified initial calculator output, savings-currency conversion and exchange-rate visibility, and contact dialog opening/closing. Desktop page had no horizontal overflow or broken images.
