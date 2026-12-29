+++
title = "IOE Examination Package Management System (EPMS)"
description = "Full-stack system digitizing the examination package lifecycle, deadline enforcement, and examiner remuneration for the Institute of Engineering (IOE), Tribhuvan University."
date = 2023-11-15
weight = 4

[taxonomies]
technologies = ["React 18", "Vite", "NestJS 10", "TypeScript", "MySQL", "TypeORM", "Ant Design", "TanStack React Query", "Clean Architecture", "React-PDF"]
tags = ["Education", "Full-Stack", "Clean Architecture"]

[extra]
role = "Full-Stack Developer"
domain = "Education"
category = "Higher Education Platform"
period = "2023 — 2024"
featured = true
outcome = "Digitized exam package lifecycle across IOE campuses"
image = "images/project-ioe.svg"
image_alt = "IOE Examination Package Management System (EPMS) interface preview"
image_caption = "Placeholder preview — replace static/images/project-ioe.svg with a real screenshot"
highlights = [
    "Architected and ported the end-to-end Examination Package Management System for the Institute of Engineering (IOE), Tribhuvan University, digitizing the exam paper package lifecycle across engineering campuses.",
    "Engineered backend services with Hexagonal / Clean Architecture in NestJS, separating domain logic, application use cases, and TypeORM persistence with global JWT role/privilege guards.",
    "Implemented complex package state machines tracking examination packages through distinct statuses with automated deadline enforcement.",
    "Engineered the remuneration calculation engine calculating examiner payouts based on copy counts and submission timeliness (early/late tier rates), with automated voucher PDF generation via @react-pdf/renderer.",
    "Built the reactive frontend with React 18, Vite, Ant Design, and TanStack React Query for performant server-state management, bulk package assignments, and administrative dashboards."
]
+++

### Overview

Built for the **Institute of Engineering (IOE), Tribhuvan University**, EPMS digitizes how examination paper packages are assigned, tracked, evaluated, and settled across engineering campuses.

### Architecture & Implementation

#### Hexagonal / Clean Architecture
- Structured **NestJS 10** backend services with explicit separation between domain entities, application use cases, and **TypeORM / MySQL** persistence adapters.
- Protected endpoints with global **JWT** role and privilege guards to enforce strict campus and administrative permissions.

#### Package Lifecycle State Machine
- Modeled examination packages through deterministic status transitions with automated deadline enforcement to track custody and completion across evaluation stages.

#### Remuneration Engine & Voucher Generation
- Built a payout calculation engine computing examiner remuneration from copy counts and submission timeliness across early and late rate tiers.
- Automated print-ready payment voucher generation via **`@react-pdf/renderer`**.
- Delivered administrative dashboards and bulk package assignment workflows in **React 18, Vite, Ant Design, and TanStack React Query**.
