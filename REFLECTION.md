# Reflection: Building with AI Agents

## What I Learned

The most important insight from this project was learning to treat AI agents as **pair programmers with domain blindness**. They can generate syntactically correct, idiomatically clean code faster than any human — but they have no understanding of whether the *output makes sense in your specific domain*.

The GHG compliance formulas are a perfect example. Claude generated the `ComplianceBalance.compute()` method correctly on the first try when given the formula explicitly. But the same agent, when asked to generate test expectations, produced plausible-looking numbers that were subtly wrong (263,237,040 instead of 263,082,240 — a small floating-point difference, but a real one). Only by running `node -e "console.log((89.3368-88.0)*4800*41000)"` independently did I catch it. **The agent is not a calculator. It is a very confident text predictor.**

A more expensive lesson: the pool test failure. The agent suggested pairing R002 (ghg=88.0) and R003 (ghg=93.5) as a pool — which sounds reasonable because one is compliant and one is not. But the math shows R003's deficit (−870M) dwarfs R002's surplus (+263M), making the aggregate −607M. The agent had no concept of the numbers it was proposing. I only found it by asking the agent to compute the CB values explicitly, which immediately exposed the error.

This points to a pattern: **use the agent to generate, then use the agent again to verify the generation**. A second targeted prompt ("compute the CB for each ship and tell me if the pool sum is valid") was far more useful than trying to read through the generated test code manually.

## Efficiency Gains vs Manual Coding

The gains were concentrated in three areas:

**Boilerplate elimination** was the biggest win. The repository port interfaces, in-memory repository implementations, Express controller shell, Prisma schema, and seed file — these would collectively have taken 2–3 hours of focused typing. The agent produced them in minutes, correctly following the hexagonal pattern once the first example was established. The `InMemoryBankRepository` with FIFO `apply` logic was particularly good — logic I might have gotten wrong on a first pass.

**Architecture scaffolding** was the second win. Explaining hexagonal architecture in a prompt and getting back a correct folder structure with properly layered imports is genuinely useful. Early in the project, this let me focus on the compliance logic rather than file organization.

**Test scaffolding** was more mixed. The unit tests were excellent — given a use-case name and its inputs/outputs, the agent produced correct `describe/it/expect` structures. Integration tests were weaker, as shown by the pool test failure. The agent doesn't naturally account for stateful concerns like "this endpoint requires a prior endpoint call to have been made on the *same app instance*."

## Improvements I Would Make Next Time

**Prompt the ports before the implementations.** I generated use-cases and repositories somewhat in parallel. In retrospect, I should have generated all four port interfaces first, reviewed them, then prompted the agent to implement each adapter against those contracts. This would have avoided the import path issues that required manual correction.

**Create a single domain prompt document.** For a domain as formula-heavy as FuelEU, I'd write a brief "domain spec" file upfront — CB formula, article references, target intensities, energy factor — and include it in every agent prompt. Repeating the formula in each prompt is tedious; a reference document would make prompts shorter and outputs more consistent.

**Generate test data separately.** I would have the agent produce a `testFixtures.ts` file with pre-computed CB values for all five routes at all relevant years, verified once manually. Then every test would import from this file rather than recomputing inline. This eliminates the category of bug where test expectations are numerically wrong.

**Scope agent tasks more narrowly.** The biggest failures happened when I asked for "a React component with these features" and got back 150 lines of interleaved concerns. Smaller, more focused prompts — "generate the hook for this API call" followed by "generate the table component that receives this hook's output as props" — produced consistently better results.

Overall, AI agents probably compressed a 3-day project into roughly one day of focused work. The irreplaceable human contribution was domain understanding: knowing that a negative pool sum is invalid, knowing that compliance balance math must be verified, and knowing that the hexagonal boundary must actually be enforced and not just named in a folder structure.
