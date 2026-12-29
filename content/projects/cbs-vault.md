+++
title = "Vault & Core Banking Management System (CBS)"
description = "Enterprise banking cash management backend tracking multi-branch cash vaults, inter-branch transfers, denomination records, and LDAP access control."
date = 2024-01-20
weight = 3

[taxonomies]
technologies = ["NestJS", "TypeScript", "TypeORM", "MSSQL", "MySQL", "LDAP / Active Directory", "Event-Emitter", "Docker", "Excel / Cron"]
tags = ["FinTech", "Backend", "Security"]

[extra]
role = "Backend Developer"
domain = "FinTech"
category = "Core Banking & Cash Management"
period = "2023 — 2024"
featured = true
outcome = "Zero-discrepancy daily closing across branch vaults"
image = "images/project-cbs.svg"
image_alt = "Vault & Core Banking Management System (CBS) interface preview"
image_caption = "Placeholder preview — replace static/images/project-cbs.svg with a real screenshot"
highlights = [
    "Developed an enterprise banking cash management backend tracking multi-branch cash vaults, inter-branch currency transfers, and denomination records.",
    "Integrated LDAP / Active Directory (ldapjs) protocol to enforce strict internal domain-level access control and employee auditability.",
    "Built automated CBS transaction chain parsers and currency exchange rate reconciliation routines, ensuring zero-discrepancy daily closing.",
    "Implemented event-driven audit logging with @nestjs/event-emitter, ensuring complete tamper-proof transaction histories."
]
+++

### Overview

The **Vault & Core Banking Management System** manages physical cash operations across bank branches, recording vault balances, inter-branch currency transfers, and note-level denomination counts alongside automated core banking reconciliation.

### Architecture & Implementation

#### Reconciliation & Ledger Integrity
- Modeled multi-branch cash vault and denomination schemas across **MSSQL** and **MySQL** using **TypeORM**.
- Built automated **CBS transaction chain parsers** and scheduled currency exchange rate reconciliation routines via Excel/Cron jobs, maintaining **zero-discrepancy daily closing**.

#### Enterprise Directory Authentication
- Integrated **LDAP / Active Directory (`ldapjs`)** to authenticate employees directly against the bank's internal directory and enforce domain-level access controls.

#### Event-Driven Audit Logging
- Implemented decoupled, append-only audit trails using **`@nestjs/event-emitter`**, capturing complete, tamper-proof transaction histories for internal compliance and review.
