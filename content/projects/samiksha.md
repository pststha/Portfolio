+++
title = "Samiksha Publication E-Commerce Platform"
description = "Full-stack publication and book distribution platform built with Next.js 15, NestJS, OpenSearch, and multi-gateway cryptographic payments."
date = 2024-08-01
weight = 5

[taxonomies]
technologies = ["Next.js 15", "React 19", "NestJS", "TypeScript", "MySQL", "TypeORM", "OpenSearch", "eSewa", "Khalti", "ConnectIPS", "Stripe", "AWS S3", "KaTeX", "Sparrow SMS"]
tags = ["E-Commerce", "Full-Stack", "Payments", "Search"]

[extra]
role = "Full-Stack Developer"
domain = "E-Commerce"
category = "Publishing & Distribution"
period = "2024 — Present"
featured = true
outcome = "4 payment gateways with 100% settlement reliability"
image = "images/project-samiksha.svg"
image_alt = "Samiksha Publication E-Commerce Platform interface preview"
image_caption = "Placeholder preview — replace static/images/project-samiksha.svg with a real screenshot"
highlights = [
    "Developed an enterprise full-stack publication and book distribution platform using Next.js 15 (App Router, React 19) and NestJS, serving thousands of students and academic institutions.",
    "Architected a multi-gateway payment infrastructure supporting eSewa, Khalti, Stripe, and ConnectIPS (implementing cryptographic .pfx digital certificates via node-forge) ensuring 100% transaction settlement reliability.",
    "Integrated OpenSearch cluster for high-performance full-text search, fuzzy matching, and filtering across large catalogs of books, authors, ISBNs, and categories.",
    "Built interactive frontend experiences in Next.js 15 with TanStack React Query v5, Ant Design 5, interactive PDF flipbook viewers, and KaTeX mathematical typesetting.",
    "Configured AWS S3 for secure digital book asset distribution and Sparrow SMS API for automated SMS order status tracking."
]
+++

### Overview

A full-stack publishing and book distribution platform serving students and academic institutions across Nepal, combining high-speed catalog discovery, multi-gateway checkout, and secure digital content delivery.

### Architecture & Implementation

#### Multi-Gateway Payment Infrastructure
- Unified checkout across **eSewa, Khalti, Stripe, and ConnectIPS** behind a consistent payment orchestration layer in **NestJS**.
- Implemented **ConnectIPS** digital payload signing using `.pfx` certificates parsed with `node-forge`, achieving **100% transaction settlement reliability**.

#### OpenSearch Catalog Discovery
- Integrated an **OpenSearch** cluster to power full-text search, fuzzy matching, and multi-facet filtering across books, authors, ISBNs, and academic categories.

#### Modern Next.js 15 Storefront & Asset Delivery
- Built the storefront on **Next.js 15 (App Router, React 19)** with **TanStack React Query v5** and **Ant Design 5**.
- Embedded interactive PDF flipbook previews and **KaTeX** mathematical typesetting for academic titles.
- Configured **AWS S3** for secure digital book distribution and **Sparrow SMS API** for automated order status updates.
