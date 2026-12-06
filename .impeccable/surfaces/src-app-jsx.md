---
version: 1
slug: "src-app-jsx"
primary_target: "src/App.jsx"
related_targets: ["index.html"]
---

# Landing page: sorveteria artesanal

## Scope and mode

One-page site: the existing hero plus six sections below the fold (marquee, flavour catalogue, why-us, combo banner, testimonials, hours with the order ("Horários & Pedido"; becomes "Onde Encontrar & Horários" once a real address is filled in) and the footer). Mode: Persuade.

## Audience, job, action

People choosing an ice cream nearby or for delivery. Job: pick a flavour, see what is in it and what it costs, put an order together and send it, or find the shop. Action: the order bag, sent as a WhatsApp message; secondary: visit the shop.

## Proof and content

Only the owner's claims (artesanal, feito com amor, ingredientes frescos, sem conservantes, cremoso de verdade; leite fresco de fazenda, casquinha assada na hora, caldas naturais de fruta). Prices, hours and testimonials are labelled examples gathered in one config block; address and social profiles stay empty and hidden until the owner fills in real ones (decided 2026-12-06: no invented address or handles that could match a real place or account); "Compra Verificada" only on real reviews. Real photography for the process section.

## Constraints

React 18 + Tailwind 3 + Framer Motion + lucide-react only; no custom CSS outside Tailwind. Portuguese copy, the "ICE CREAM" lettering stays. Artifact CSP: images are the artifact's own files. whileInView entrances requested by the owner.

## Memorable moment

Choosing a flavour anywhere recolours the whole page, and the combo builder drops three real cones into their slots with the hero's spring.

## Unresolved

Shop name, address, hours, WhatsApp number, delivery link, social profiles, prices and real reviews.

## Direction contract

THESIS: The page is the shop's counter following the chosen flavour: the cone picked in the hero or the catalogue recolours every section, and every section leads into one order bag sent by WhatsApp. It refuses the category default of a pastel template with identical icon cards and a fake-review carousel.

OWN-WORLD: Inherited from the hero: flat flavour fields (pink #C57B96, chocolate #5C3A2E, mint #68A691, mango #E59A3C), cream drips and rounded sprinkles, cut-out cone photos standing in syrup puddles, Outfit semibold, chip pills with a 1.5px line border, accent pills with a shine. New sections alternate cream white #FFF9FA and the flavour's pastel, set text in the flavour's deep tone, scatter sprinkles at the edges and close on syrup waves.

STORY: The visitor picks a flavour, reads what is in it and its example price, believes the process claims shown with a real photo, builds a three-cone combo, reads labelled example reviews, and sends the bag by WhatsApp beside the example opening hours.

FIRST VIEWPORT: The existing hero, translated: logo left, pill nav centre, round search, heart and bag right; giant white ICE CREAM behind the centred cone in its puddle; "Deliciosamente cremoso" above ICE, "Feito com amor!" under AM; intro and "Pedir agora" left; flavour picker right. Primary action "Pedir agora" adds the current flavour to the bag. The marquee band starts at the hero's bottom edge.

FORM: seed: none (pinned) "Entregue o código completo unindo a Hero Section que você já criou com todas essas novas seções" + "Todas as novas seções devem continuar respeitando a identidade visual artesanal da página (bordas arredondadas, estética cremosa, granulado sutil, tipografia limpa) e reagir dinamicamente à cor do sabor selecionado lá no topo". Signature interaction: the combo builder's three slots filling with real cones on the hero's spring (rotate -15 to 0, scale 0.8 to 1), feeding the shared bag. Motion grammar: the spring for cones, exponential ease-out reveals from visible defaults (clip-path on the photo, rising cards, reviews rotating into place), the marquee and footer waves as the only loops, transforms off under reduced motion.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
