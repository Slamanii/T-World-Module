T-World-Module

# AI Usage Token Assignment Platform

A mock MERN/TypeScript platform where users submit prompts, earn platform
tokens for successful AI runs, convert those tokens to mock crypto assets
at a fixed exchange rate and simulate withdrawing them through a
blockchain-inspired ledger and signature-verification flow.
Note the tokens where treated as asset value stored in the wallets state.

## Core Features

- **AI-usage token rewards**: submit a prompt, get an AI-generated summary,
  earn tokens on a successful run

- **Token-to-crypto conversion**: convert earned tokens to other tokens, MOCK_USDT /
  MOCK_ETH at a fixed mock exchange rate

- **Simulated withdrawal flow**: converted assets move through a
  transaction lifecycle tracked by it's status, it holds a mock transaction hash,
  mirroring how a real on-chain transfer would be tracked

- **Custodial wallet + signature verification**: An extra step was taken to 
  setup a custodial wallet for each user, holding a server-held keypair; 
  conversions are signed and verified through a simulated program-verifier stage

- **Media/avatar storage flow**: uploads go through a pluggable storage
  provider (Cloudinary in this build) and are promoted to a second,
  longer-term storage tier in the same request

## Architecture Decisions

- **Provider pattern for AI and storage** (`AIProvider` / `StorageProvider`
  interfaces with mock + real implementations behind a factory): lets the
  app run fully mocked with no credentials configured and swap in a real
  AI service or storage backend without touching calling code.

- **Append-only token ledger**: `TokenTransaction` records are never
  mutated; balance is derived from the ledger, inspired by how a real
  chain's transaction history works, without writing an actual smart
  contract.

- **JWT access + refresh token pattern**, refresh tokens stored
  server-side so sessions can be revoked.

- **Custodial wallets**: chosen deliberately over non-custodial for this
  mock project, since the assessment explicitly allowed mocking the chain
  layer and custodial keeps the UX simple without sacrificing the
  signature-verification demonstration.

## Tech Stack

MERN (MongoDB/Mongoose, Express, React, Node), TypeScript throughout, Zod
for request/env validation, JWT for auth, tweetnacl + bs58 for mock
signature signing/verification, Cloudinary for media storage.

## Setup

See `.env.example` in both `server/` and `client/` for required
environment variables. Run each with `npm install && npm run dev` from
its own directory (two separate projects, one directory, not a monorepo).

## Honest Notes

Most of the engineering time went into the backend: API design, the
token ledger, wallet and signature-verification flows and the
provider pattern abstractions. The frontend works end-to-end but is
intentionally plain, a deliberate trade-off given the time
constraints, please do not access this as an oversight.

A few areas leaned on AI-assisted research rather as
implementations on tools and frameworks I was unfamiliar needed explanation:
working out MongoDB/Mongoose connection(I work with postgres supabase and prisma 
style setup and querying usually) and schema conventions, evaluating Cloudinary's upload API
and reasoning through what a pluggable AI-provider abstraction should look like before
settling on a mocked implementation, that mock provider is intentionally
simple rather than a faithful simulation of a real summarization model.

## What I'd Prioritize Next

- Wire up a real tone/length selector in the UI instead of hardcoded defaults
- Add automated tests around the ledger and conversion flows
- Polish frontend error states and loading feedback
- Include a prompt queue
