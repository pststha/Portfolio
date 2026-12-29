+++
title = "Implementing Hexagonal Architecture in NestJS"
description = "Structuring Ports and Adapters in TypeScript and NestJS to isolate business rules, simplify testing, and reduce system coupling."
date = 2024-09-12
weight = 1

[taxonomies]
technologies = ["NestJS", "TypeScript", "Clean Architecture", "TypeORM"]
tags = ["Backend", "Clean Architecture", "NestJS"]

[extra]
read_time = "6 min read"
category = "Architecture"
featured = true
image = "images/writing-hexagonal.svg"
image_alt = "Hexagonal Architecture Ports and Adapters diagram"
+++

When backend systems have to survive years of changing business requirements, framework upgrades, and persistence migrations, coupling business rules directly to an ORM or HTTP layer creates lasting drag.

Here is the Ports and Adapters layout I use in production NestJS services to isolate domain logic and cut system coupling by 35%.

### Why Framework-Coupled Services Break Down

In a default NestJS codebase, requests typically flow through a thin stack:

```text
Controller -> Service -> TypeORM Repository -> Database
```

For small CRUD services this works well. As domain complexity grows, three issues surface quickly:

1. **ORM decorators leak into business entities.** `@Entity`, `@Column`, and relation metadata turn domain models into database rows.
2. **Services depend on concrete persistence details.** Moving between PostgreSQL, MySQL, or MSSQL forces changes inside core business logic.
3. **Unit tests require heavy infrastructure setup.** Testing a state transition or pricing calculation ends up mocking half of TypeORM.

### Ports and Adapters in Practice

Hexagonal Architecture places domain rules at the center and isolates external concerns behind explicit TypeScript interfaces (**Ports**) satisfied by swappable implementations (**Adapters**).

```text
HTTP Controller ──► Input Port ──► Domain Core ──► Output Port ──► TypeORM / S3 / Payments
```

#### 1. Keep Domain Entities Framework-Free

Domain classes enforce invariants directly without NestJS or TypeORM imports:

```typescript
// domain/entities/examination-package.entity.ts
export class ExaminationPackage {
  constructor(
    public readonly id: string,
    public readonly subjectCode: string,
    public readonly totalScripts: number,
    private _status: PackageStatus,
    public readonly deadline: Date
  ) {}

  public markAsEvaluated(evaluatedScripts: number): void {
    if (evaluatedScripts !== this.totalScripts) {
      throw new DomainError('Evaluated script count mismatch');
    }
    this._status = PackageStatus.EVALUATED;
  }

  get status(): PackageStatus {
    return this._status;
  }
}
```

#### 2. Define Output Ports as Interfaces

Application use cases depend only on the port contract and an injection token:

```typescript
// application/ports/package-repository.port.ts
export interface IPackageRepository {
  findById(id: string): Promise<ExaminationPackage | null>;
  save(pkg: ExaminationPackage): Promise<void>;
}

export const PACKAGE_REPOSITORY_TOKEN = Symbol('IPackageRepository');
```

#### 3. Implement Persistence Adapters Separately

The TypeORM repository sits in the infrastructure layer and translates between ORM records and domain entities via a mapper:

```typescript
// infrastructure/persistence/typeorm-package.repository.ts
@Injectable()
export class TypeOrmPackageRepository implements IPackageRepository {
  constructor(
    @InjectRepository(PackageOrmEntity)
    private readonly repo: Repository<PackageOrmEntity>,
    private readonly mapper: PackageMapper
  ) {}

  async findById(id: string): Promise<ExaminationPackage | null> {
    const orm = await this.repo.findOne({ where: { id } });
    return orm ? this.mapper.toDomain(orm) : null;
  }

  async save(pkg: ExaminationPackage): Promise<void> {
    const orm = this.mapper.toOrm(pkg);
    await this.repo.save(orm);
  }
}
```

#### 4. Wire Adapters in the NestJS Module

```typescript
@Module({
  providers: [
    SubmitEvaluationUseCase,
    {
      provide: PACKAGE_REPOSITORY_TOKEN,
      useClass: TypeOrmPackageRepository,
    },
  ],
})
export class ExaminationModule {}
```

### Practical Payoff

- **Fast, deterministic tests:** Core use cases run against in-memory port fakes in milliseconds.
- **Contained migrations:** Swapping SQL dialects or external providers stays localized to adapter modules.
- **Clear team boundaries:** Domain behavior, API contracts, and infrastructure integrations evolve independently.
