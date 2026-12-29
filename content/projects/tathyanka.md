+++
title = "Tathyanka — Financial & Stock Analytics Platform"
description = "End-to-end capital market analytics platform delivering real-time stock analysis, ticker metrics, and mutual fund NAV tracking for Nepal."
date = 2024-06-15
weight = 1

[taxonomies]
technologies = ["Next.js", "React", "Node.js", "Express", "Sequelize", "MySQL", "Redux Toolkit", "Highcharts", "ApexCharts", "D3.js", "Plotly", "Tailwind CSS", "SWR"]
tags = ["FinTech", "Full-Stack", "Data Visualization"]

[extra]
role = "Full-Stack Developer"
domain = "FinTech"
category = "Financial & Stock Analytics"
period = "2024"
featured = true
outcome = "Automated cron ratio pipelines with dual-calendar (AD/BS) support"
image = "images/project-tathyanka.svg"
image_alt = "Tathyanka — Financial & Stock Analytics Platform interface preview"
image_caption = "Placeholder preview — replace static/images/project-tathyanka.svg with a real screenshot"
highlights = [
    "Architected an end-to-end capital market analytics platform providing real-time stock analysis, ticker metrics, and mutual fund NAV tracking for Nepal.",
    "Built interactive financial data visualizations using Highcharts, ApexCharts, Plotly, and D3.js for dynamic market trend analysis.",
    "Engineered automated cron ingestion pipelines with Node-Schedule and Excel/CSV parsers, computing complex financial ratios (IRR, PE ratios).",
    "Integrated dual-calendar systems (Gregorian and Bikram Sambat) and utilized SWR caching to significantly reduce API calls and render times."
]
+++

### Overview

**Tathyanka** is a capital market analytics platform built for Nepal's stock and mutual fund ecosystem. It consolidates live ticker data, fundamental ratios, and mutual fund Net Asset Value (NAV) histories into an interactive analytical interface.

### Architecture & Implementation

#### Interactive Financial Visualizations
- Built multi-series market charts and ratio comparisons using **Highcharts, ApexCharts, Plotly, and D3.js** for responsive trend inspection.
- Structured frontend state with **Redux Toolkit** and **Next.js**, keeping heavy chart updates isolated from surrounding UI state.

#### Automated Ingestion & Ratio Computation
- Engineered scheduled ingestion pipelines with **Node-Schedule** and streaming Excel/CSV parsers to process market filings and price feeds into **MySQL** via **Sequelize**.
- Automated calculation of key financial indicators including **IRR** and **PE ratios** during ingestion so read endpoints remain fast under load.

#### Dual-Calendar & Client Caching
- Integrated synchronized **Gregorian (AD)** and **Bikram Sambat (BS)** date handling across reporting windows, charts, and historical lookups.
- Applied **SWR** stale-while-revalidate caching on the frontend to cut redundant API requests and improve perceived navigation speed.
