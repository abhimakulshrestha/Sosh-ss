# UI component sources

## Aceternity UI — Comet Card

The spring-driven perspective interaction in `apps/web/src/components/ui/comet-card.tsx`
is adapted from Manu Arora's free Comet Card component:

- Documentation: https://ui.aceternity.com/components/comet-card
- Original source: https://ui.aceternity.com/registry/comet-card.json
- License: https://ui.aceternity.com/licence

Changes: project CSS instead of Tailwind utilities, limited rotation, no glare overlay,
pointer-only interaction, reduced-motion support, and reset on pointer cancellation.
Used as part of the SOSH’SS end product, not as a component library or template for resale.

The role-tab indicator uses Aceternity's shared-layout tab pattern with the existing
Base UI accessible tab controls. Motion handles the spring interpolation.

## Other resources

- Motion: https://motion.dev (MIT; license distributed with the installed package).
- DM Sans and Bricolage Grotesque: Google Fonts, SIL Open Font License; served locally
  by Next.js font optimization, with no runtime Google font requests.
- Lucide: https://lucide.dev (ISC; existing project dependency).

The collaboration sculpture and page compositions are original CSS artwork. No stock
photographs, generated portraits, purchased assets, or premium Aceternity blocks are used.
