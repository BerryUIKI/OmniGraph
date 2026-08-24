<div align="center">

# OmniGraph

### The Next-Generation Multimodal Knowledge Base & Infinite Canvas Platform

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![GitHub Repository](https://img.shields.io/badge/GitHub-BerryUIKI%2FOmniGraph-181717?logo=github)](https://github.com/BerryUIKI/OmniGraph.git)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x%2F6.x-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Rust](https://img.shields.io/badge/Rust-2024_Edition-DEA584?logo=rust)](https://www.rust-lang.org/)
[![Turborepo](https://img.shields.io/badge/Monorepo-pnpm_%2B_Turborepo-EF4444?logo=turborepo)](https://turbo.build/)

<p align="center">
  <strong>Local-First • Real-Time Collaborative • Infinite Canvas • Multi-Engine AI Copilot</strong>
</p>

</div>

---

## 📖 Overview

**OmniGraph** is a modern, high-performance, local-first workspace designed for creative thinking, structured note-taking, and complex knowledge graphs. By seamlessly unifying documents, whiteboards, spreadsheets, and multimodal AI capabilities into an infinite canvas, OmniGraph empowers individuals and teams to organize ideas without boundaries.

> **Note**: OmniGraph originates from and builds upon open-source foundations from AFFiNE / BlockSuite, completely restructured and modernized with streamlined monorepo orchestration, unified testing suites, fine-grained reactive state models, and lightweight high-throughput data layers.

---

## ✨ Key Features

- 🎨 **Hyper-Merged Infinite Canvas**: Freely mix rich text, sticky notes, mind maps, database views, PDFs, and code sandboxes on an edgeless canvas.
- 🔒 **Local-First Architecture**: Your data resides on your disk first. Work offline seamlessly with real-time CRDT synchronization when connected.
- ⚡ **High-Performance Rust Core**: Native SQLite storage engine, sub-millisecond CRDT binary sync (`y-octo`), and native audio/screen media processing.
- 🤖 **Multimodal AI Copilot**: Intelligent context indexing, automatic mindmap expansion, document summarization, and vector search powered by local or cloud LLM runtimes.
- 🌐 **Modern Full-Stack Architecture**:
  - **Client**: React 19, BlockSuite canvas engine, Zero-runtime Vanilla Extract styling, and fine-grained Signals state.
  - **Server**: NestJS / Hono high-throughput service layer, Drizzle ORM, WebSocket CRDT synchronization, and Redis Pub/Sub.
  - **Tooling**: pnpm workspaces + Turborepo 2.x pipeline with unified Vitest test execution.

---

## 🏗️ Architecture

```mermaid
graph TD
    subgraph Multiplatform Clients
        Web["Web Application (@affine/web)"]
        Desktop["Desktop Client (Electron / Tauri)"]
    end

    subgraph Frontend Core & Canvas Engine
        Core["OmniGraph Core (React 19 + Signals)"]
        BlockSuite["BlockSuite Canvas & GFX Engine"]
        Infra["Reactive Infrastructure Layer"]
    end

    subgraph Native Rust Engine
        NativeCore["Rust Workspace (NAPI-RS / UniFFI)"]
        NBStore["NBStore + SQLite v1 + y-octo CRDT"]
        MediaRuntime["Media Processor + Local LLM Runtime"]
    end

    subgraph Backend Cloud & Synchronization
        Server["OmniGraph Server (NestJS / Hono + WebSocket)"]
        Drizzle["Drizzle ORM + PostgreSQL + pgvector"]
        RedisSync["Redis Pub/Sub & BullMQ"]
    end

    Multiplatform Clients --> Core
    Core --> BlockSuite
    Core --> Infra
    Desktop --> NativeCore
    Core --> NativeCore
    Core <--> Server
    Server --> Drizzle
    Server --> RedisSync
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js**: `>=22.12.0`
- **pnpm**: `>=9.0.0` (or `corepack enable`)
- **Rust Toolchain**: `stable` (Edition 2024)
- **Docker**: For local PostgreSQL, Redis, and MinIO services

### 1. Clone the Repository

```bash
git clone https://github.com/BerryUIKI/OmniGraph.git
cd OmniGraph
```

### 2. Install Dependencies

```bash
pnpm install
```

### 3. Initialize Environment & Database

```bash
# Start backend backing services (PostgreSQL, Redis)
docker compose -f .docker/dev/compose.yaml up -d

# Initialize schemas and migrations
pnpm --filter @affine/server init
```

### 4. Start Development Mode

```bash
# Start web client and backend services concurrently
pnpm dev
```

The web application will be accessible at `http://localhost:8080`.

---

## 🧪 Testing & Code Quality

OmniGraph uses **Vitest** for a unified testing experience across both frontend and backend modules:

```bash
# Run all unit and integration test suites
pnpm test

# Run tests with code coverage
pnpm test:coverage

# Lint and format code with Oxlint & Oxfmt
pnpm lint
pnpm lint:fix

# Full monorepo type-checking
pnpm typecheck
```

---

## 📦 Monorepo Structure

```text
OmniGraph/
├── blocksuite/            # Canvas editor engine, blocks, and graphical components
├── packages/
│   ├── backend/
│   │   ├── native/        # High-performance native Rust server bindings
│   │   └── server/        # Cloud service, GraphQL/REST APIs, Drizzle ORM, WebSocket
│   ├── common/
│   │   ├── infra/         # Dependency injection, Signals, reactive data stores
│   │   └── native/        # Shared native cryptographic and CRDT utilities
│   └── frontend/
│       ├── apps/          # Web, desktop, and client entry points
│       ├── component/     # Reusable design system components
│       ├── core/          # Main application business logic and modules
│       └── native/        # Client-side Rust bindings (SQLite, NBStore)
├── tools/                 # Build orchestration, linting, and CLI tools
└── tests/                 # End-to-end integration and Playwright test suites
```

---

## 🤝 Contributing

Contributions to OmniGraph are warmly welcomed! Please check out [CONTRIBUTING.md](docs/CONTRIBUTING.md) to get started with our development guidelines, code standards, and branch workflow.

---

## 📄 License

OmniGraph is licensed under the [MIT License](LICENSE).
