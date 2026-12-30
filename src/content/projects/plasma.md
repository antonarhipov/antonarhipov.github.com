---
title: "Plasma"
description: "A constraint solver for the Blood language that turns lessons, shifts, and deliveries into a plan that works."
preview: "../../assets/projects/plasma.webp"
previewAlt: "Plasma website with the headline A constraint solver for Blood, the ringed logo, and a solved school timetable"
cardPreview:
  image: "../../assets/projects/plasma.svg"
  alt: "Illustrated Plasma preview with a solved timetable grid, a score of zero, and the ringed logo mark"
order: 12
tags: ["blood", "constraint-solver", "scheduling"]
url: "https://github.com/antonarhipov/plasma"
liveUrl: "https://antonarhipov.com/plasma/"
liveKind: "website"
category: "Tools"
---

A constraint solver library written in [Blood](https://blood-lang.org/). You describe what a good plan looks like: hard rules that must hold, soft ones that should. Plasma searches for a plan that fits, whether it is a school timetable, a shift roster, or a delivery route.

It follows the design of Timefold Solver Community Edition: incremental constraint streams, construction heuristics, local search, and score explanation. Early, pre-1.0 work on a pre-alpha language.
