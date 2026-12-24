# STAYS — Stage 8 frontend progress

## Implemented in this pass
- Applied the approved warm ivory and forest-green visual system to the navigation, homepage hero, discovery section, property cards, and footer.
- Reworked the property detail page around the approved booking-reference layout:
  - large property photo
  - property title, location, and verified-stay treatment
  - check-in, check-out, duration, and guest summary
  - nightly rate, subtotal, fees/taxes, and total
  - prominent secure reservation action
  - responsive layout for smaller screens
- Preserved the existing React Router routes, property data, search/filter components, favourites, and sign-in navigation.

## Important implementation status
- The booking action still follows the existing sign-in flow.
- Availability validation, persistent booking records, real guest selection, booking confirmation, and live QR/PDF receipt generation are not implemented in this pass; those require later stages and backend integration.
- The fees/taxes value is a frontend estimate for layout preview, not a final tax calculation.
- A production build has not been verified in this environment because dependencies were not installed.

## Run locally
1. Install Node.js (LTS).
2. Run `npm install`.
3. Run `npm run dev`.
4. Run `npm run build` to verify the production build.

## Visual refinement requested
- Favourite heart controls now use a light, clearly visible background with a red heart in both default and selected states; selected state uses a soft blush background, not green.
- Property-card titles, ratings, locations, and prices use darker high-contrast text.
- Property detail summary, feature copy, and description paragraphs use darker text for readability.
