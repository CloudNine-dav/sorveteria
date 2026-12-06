# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

People choosing an artisan ice cream nearby or for delivery: they want to see the flavours and prices, put an order together and send it, or find the shop's address and opening hours. (Inferred from the brief of 2026-12-05; no audience research on hand.)

## Product Purpose

A one-page site for an artisan ice-cream shop (sorveteria artesanal). It shows the signature flavours, turns interest into an order sent over WhatsApp or delivery, and tells visitors where and when to find the shop. Success is an order or a visit.

## Positioning

The owner's own claims, given in the brief: 100% artesanal, feito com amor, ingredientes frescos, sem conservantes, cremoso de verdade; leite fresco de fazenda, casquinha assada na hora, caldas naturais de fruta. These are the only product claims on record; nothing beyond them may be asserted.

## Operating Context

Orders arrive by WhatsApp or a delivery app; there is no online checkout or backend. The page is published as a claude.ai artifact under a content security policy, so every image and script ships as the artifact's own files.

## Capabilities and Constraints

- Four signature flavours, each with its own colour set and cut-out cone photo: Morango com Calda, Chocolate Belga, Menta com Flocos, Manga Tropical. The flavour chosen in the hero colours the whole page.
- Stack: React 18, Tailwind CSS 3, Framer Motion and lucide-react only; no other UI libraries and no custom CSS outside Tailwind (owner's constraint). Built with esbuild into assets/app.js and assets/app.css.
- Undecided: the shop's name (placeholder "Sorveteria" in `BRAND`), address, opening hours, WhatsApp number, delivery link, social profiles and prices.

## Brand Commitments

- All copy in Brazilian Portuguese; the giant "ICE CREAM" lettering in the hero stays in English (confirmed 2026-12-05).
- Owner's binding visual rule for every section: rounded shapes, a creamy look, subtle sprinkles, clean type, and colour that follows the selected flavour or alternates between cream white #FFF9FA and the palette's pastel tones.

## Evidence on Hand

- Cone photos: img/morango.webp, img/chocolate.webp, img/menta.webp, img/manga.webp (free licences, credits in `FLAVORS`).
- The milkshake poster (pistache, morango, doce de leite at R$ 18,90) was a reference only; it is not the shop's menu (confirmed 2026-12-05).
- No real address, hours, WhatsApp, prices, testimonials or social profiles exist yet. Hours, prices and testimonials appear as example data, labelled as examples on the page and kept in one block of code (confirmed 2026-12-05). Address and social profiles are left empty and hidden until real ones exist: no invented address or handle that could match a real place or account (decided 2026-12-06). Testimonials are labelled examples; the "Compra Verificada" badge may only appear on real, registered reviews.

## Product Principles

- Every fact is real or visibly marked as an example; no invented reviews, ratings, prices or addresses presented as genuine.
- Each section moves the visitor toward an order or a visit.
- Claims stay inside the owner's list: process and ingredients, never invented figures.
- The selected flavour is the page's thread: choosing one anywhere recolours everything.
