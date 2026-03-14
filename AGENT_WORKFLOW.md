# AI Agent Workflow Log

## Agents Used

| Agent | Role |
|-------|------|
| **Claude (claude.ai)** | Primary agent — architecture design, domain modeling, use-case implementation, test authoring, debugging |
| **GitHub Copilot** | Inline completions for repetitive boilerplate (imports, interface shapes, mapper functions) |
| **Cursor Agent** | File-level generation of React components and Tailwind layouts |

---

## Prompts & Outputs

### Example 1 — Domain Layer Bootstrap

**Prompt (Claude):**
```
I'm building a FuelEU Maritime compliance platform with hexagonal architecture.
Create:
1. A ComplianceBalance value object with the formula: CB = (Target − Actual) × Energy in scope
2. A GhgIntensity value object with isCompliantWith() and percentDiffFrom() methods
3. TypeScript strict mode, no framework dependencies in the core layer
```

**Output:**
Claude generated both value objects with correct formula implementation, immutable constructors, and factory `create()` methods. The `percentDiffFrom` formula matched the spec: `((comparison / baseline) − 1) × 100`.

**Correction applied:** The initial output used `class` mutation (`this.value = ...`). I refined the prompt to enforce immutability via `private constructor` + static factory.

---

### Example 2 — CreatePool Greedy Allocation

**Prompt (Claude):**
```
Implement a CreatePool use-case following FuelEU Article 21 rules:
- Sum(adjustedCB) >= 0
- Deficit ship cannot exit worse than it entered
- Surplus ship cannot exit negative
- Use greedy allocation: sort members desc by CB, transfer surplus to deficits
Return cb_after per member.
```

**Output:**
Claude produced the greedy sort + transfer loop, with validation guards for each Article 21 rule. The logic correctly zeroes out deficit ships up to the available surplus.

**Correction applied:** Initial output didn't validate that a **surplus ship** couldn't go negative after transfers. Added the post-allocation validation loop.

---

### Example 3 — Integration Test Failure Debugging

**Prompt (Claude):**
```
My pool integration test fails with 400. R002 (ghg=88.0) and R003 (ghg=93.5) at year=2025.
Show me the CB values and whether the pool sum is valid.
```

**Output:**
Claude computed the values inline:
- R002 CB: `(89.3368 − 88.0) × 4800 × 41000 ≈ +263M`
- R003 CB: `(89.3368 − 93.5) × 5100 × 41000 ≈ −870M`
- Sum: `−607M` → invalid pool (negative aggregate)

This revealed the test expectation was wrong — the two ships cannot form a compliant pool. Claude suggested using R002 + R005 (sum ≈ +27M) instead.

---

### Example 4 — React Tailwind Dashboard (Cursor Agent)

**Prompt (Cursor):**
```
Generate a React + Tailwind dashboard with 4 tabs: Routes, Compare, Banking, Pooling.
Use a sticky header with the ship emoji, blue/slate color palette, responsive layout.
All table rows use hover:bg-slate-50. Compliance badges use green/red pill styles.
```

**Output:**
Cursor generated the `TabsLayout`, `RoutesTable`, and `CompareTable` scaffolding. Needed minor adjustments to type annotations and to add the Recharts `ComplianceChart`.

---

### Example 5 — Copilot Inline (Seed Data)

**Prompt:** Typed `const seedRoutes = [` in `seed.ts`

**Output:** Copilot autocompleted all 5 route entries from the spec dataset, including correct column names for the Prisma schema (`ghg_intensity`, `fuel_consumption`, etc.).

---

## Validation / Corrections

| Area | Agent Output | Correction Needed |
|------|-------------|-------------------|
| CB formula | Correct | None |
| Greedy pool allocation | Mostly correct | Added surplus-goes-negative guard |
| Import paths (hexagonal) | Wrong relative paths (2 levels vs 3) | Fixed `../../ports` → `../../../ports` |
| Pool test fixture | Wrong ships (negative aggregate CB) | Switched R003 → R005 based on math verification |
| React strict mode | Unused vars warning | Removed `useCompliance` import in Dashboard |

All formula outputs were verified against manual calculations before committing.

---

## Observations

### Where agents saved time
- **Boilerplate elimination**: Entity classes, repository interfaces, controller CRUD patterns — generated in seconds vs 10–15 min each manually
- **Test scaffolding**: `describe/it/expect` blocks with correct domain setup (seeding compliance records before banking tests) generated correctly
- **Formula verification**: Claude could compute CB values inline to validate test expectations, catching the wrong pool member selection immediately

### Where it failed or hallucinated
- **Import path depth**: Agents consistently got relative import paths wrong in deeply nested hexagonal structures (3–4 levels). Required manual correction every time.
- **Prisma schema vs in-memory**: One agent attempted to generate Prisma `$transaction` calls in the use-cases, violating the hexagonal boundary (infrastructure should not leak into core). Refactored to pure repository calls.
- **React hook dependency arrays**: Copilot suggested `useEffect(() => fetch(), [])` without including `filters` in the deps array for `useRoutes`. Fixed with `useCallback`.

### How tools were combined
1. Claude → architecture decisions, domain logic, formula verification, debugging
2. Copilot → boilerplate expansion (interfaces, seed arrays, repetitive TypeScript)
3. Cursor → React component scaffolding, Tailwind class generation

---

## Best Practices Followed

- **Prompt specificity**: Always included the exact formula, article reference (Art. 20/21), and constraint (e.g. "surplus ship cannot go negative") in prompts
- **Incremental validation**: Ran `npx jest` after each generated file to catch issues early
- **Domain-first generation**: Generated core domain layer before adapters — agents produce cleaner adapters when the port interfaces exist first
- **Manual math verification**: Never trusted agent-generated numeric test expectations without running `node -e "console.log(formula)"` to verify
- **Hexagonal boundary enforcement**: Rejected any agent output that imported Express/Prisma inside `src/core/`
