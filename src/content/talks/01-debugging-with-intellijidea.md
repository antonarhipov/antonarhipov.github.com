---
title: "Debugging with IntelliJ IDEA"
preview: "../../assets/talks/debugging-intellij-idea.svg"
previewAlt: "Illustrated debugging preview with a breakpoint, variables, and a magnifying glass"
order: 1
summary: "A live coding tour of advanced debugger features in IntelliJ IDEA, from lambda breakpoints to custom data renderers."
videoUrl: "https://www.youtube.com/watch?v=uRpWrcoL4Ws"
tags: ["java", "intellij idea", "debugging", "live-coding"]
---

## Devoxx France 2026

<iframe width="560" height="315" src="https://www.youtube.com/embed/SUGQ_Y2b2nU?si=hpFLy67kN3P7xI6c" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>

Most developers use breakpoints to pause execution on a line. That's about 10% of what the breakpoint system in IntelliJ IDEA can do. This session covers the other 90%.
I systematically work through every breakpoint type and configuration option:

* Lambda breakpoints and stream chain tracing
* Method breakpoints
* Non-suspending breakpoints with expression evaluation and side effects
* Conditional breakpoints
* Dependent breakpoints
* Caller and instance filters
* Suspend policies: all threads vs current thread
* Exception breakpoints

100% live debugging session — no slides. Every feature demonstrated on a Spring Boot application with realistic bugs.
