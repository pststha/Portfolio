+++
title = "Dexe E-Commerce Platform"
description = "Multi-tenant e-commerce backend powering product catalogs, dynamic pricing, multi-warehouse routing, Razorpay payments, and Shiprocket fulfillment."
date = 2024-04-10
weight = 2

[taxonomies]
technologies = ["NestJS 11", "TypeScript", "TypeORM", "PostgreSQL", "MySQL", "Redis", "AWS S3", "AWS SES", "Razorpay", "Shiprocket", "Sentry", "Docker"]
tags = ["E-Commerce", "Backend", "Payments"]

[extra]
role = "Backend Developer"
domain = "E-Commerce"
category = "Enterprise E-Commerce"
period = "2024"
featured = true
outcome = "40% reduction in database queries via Redis caching"
image = "images/project-dexe.svg"
image_alt = "Dexe E-Commerce Platform interface preview"
image_caption = "Placeholder preview — replace static/images/project-dexe.svg with a real screenshot"
highlights = [
    "Engineered a scalable multi-tenant e-commerce backend powering product catalogs, dynamic pricing, cart workflows, multi-warehouse routing, and tiered reward points.",
    "Integrated Razorpay payment gateway with transactional integrity (typeorm-transactional), signature verification, and webhook handlers.",
    "Integrated Shiprocket logistics API for automated order dispatching, dynamic shipping rate calculation, tracking, and automated AWB generation.",
    "Configured Redis caching (ioredis/Keyv) for high-frequency catalog searches, reducing database queries by 40%."
]
+++

### Overview

Built for **Dexe India**, this backend service powers a multi-tenant e-commerce operation handling structured product catalogs, dynamic pricing rules, multi-warehouse inventory routing, cart checkout workflows, and tiered customer loyalty rewards.

### Architecture & Implementation

#### Transactional Payment Processing
- Integrated **Razorpay** using `typeorm-transactional` to keep inventory updates, reward point adjustments, and order creation atomic.
- Implemented webhook signature verification and event handlers to reconcile payment capture and failure states reliably.

#### Automated Logistics via Shiprocket
- Integrated the **Shiprocket** logistics API for automated order dispatch, dynamic shipping rate calculation, real-time shipment tracking, and automated Air Waybill (AWB) generation.
- Wired transactional notifications through **AWS SES** and media storage through **AWS S3**.

#### Caching & Operations
- Configured **Redis (`ioredis` / `Keyv`)** for high-frequency catalog lookups and search queries, reducing relational database load by **40%**.
- Packaged services with **Docker** and integrated **Sentry** for runtime error monitoring across environments.
