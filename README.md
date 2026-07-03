# Architectural Blueprint: Secure Multi-Tier Containerized Infrastructure

An educational deep-dive and production-ready template demonstrating how to transition a standard full-stack application from a "naive" development setup into a hardened, optimized microservices infrastructure using Docker, Docker Compose, and Nginx.

---

## 🏗️ System Architecture & Data Flow

To ensure security, scalability, and high performance, this infrastructure avoids the standard beginner pitfall of placing all components on a single public network. Instead, it enforces a strict multi-tier topology:

[ Internet (Port 80) ]
                        │
                        ▼
            ┌───────────────────────┐
            │  Nginx Reverse Proxy  │ (Exposed Gateway)
            └───────────┬───────────┘
                        │
           ┌────────────┴────────────┐
           ▼ (frontend-net)          ▼ (frontend-net)
 ┌──────────────────┐      ┌──────────────────┐
 │   Frontend UI    │      │   Backend API    │
 │ (Static Nginx)   │      │  (Node.js App)   │
 └──────────────────┘      └────────┬─────────┘
                                    │
                                    ▼ (backend-net)
                           ┌──────────────────┐
                           │  PostgreSQL DB   │ (Isolated)
                           └──────────────────┘

### 1. The Reverse Proxy Gateway (Ingress Control)
Instead of exposing application runtimes (like Node.js or React dev servers) directly to the web, **Nginx** acts as the sole entry point. 
* It accepts incoming traffic on standard port `80`.
* It proxies static asset requests to the frontend and dynamically routes `/api/*` endpoints to the upstream backend service.
* *Why?* This prevents attackers from profiling your backend application stack directly or exploiting runtime engine vulnerabilities.

### 2. Strict Network Segmentation
This system defines two distinct, isolated virtual bridge networks:
* **`frontend-net`**: Shared only between Nginx, the Frontend UI, and the Backend API.
* **`backend-net`**: An isolated network shared exclusively between the Backend API and the PostgreSQL Database.
* *Why?* By leaving the frontend container completely out of `backend-net`, it is physically impossible for a database breach to originate from a compromised client-facing container.

---

## 🛡️ Production Hardening Best Practices

### Drop Privileges (Non-Root Execution)
Standard Docker configurations run container processes as `root`. If an attacker achieves code execution inside the container, they inherit root status over the host machine. 
* **Implementation:** This blueprint customizes the base Alpine environments, injecting explicit `USER node` and permission boundaries before application runtime. 

### Health-Dependent Boot Sequences
Distributed systems often crash on startup because the API attempts to query the database before the database engine has completely initialized.
* **Implementation:** We utilize explicit Docker `healthcheck` scripts paired with `condition: service_healthy` rules. The frontend and proxy layers wait structurally until the database passes its internal diagnostic tests.

---

## ⚡ Artifact Optimization: Multi-Stage Pipelines

Shipping development dependencies, package managers, and source text to production unnecessarily blows up image sizes and widens the attack surface. This project utilizes a strict **two-stage compilation framework**:

1. **The Builder Stage:** Pulls down heavy development toolchains, executes `npm ci` for strict version locking, and builds production-grade minified builds.
2. **The Runner Stage:** Discards the build environment entirely. It copies *only* the minified production assets into a microscopic, hardened Alpine baseline.

### Footprint Analysis:
| Container Stage | Base Setup Size | Multi-Stage Optimized Size | Delta |
| :--- | :--- | :--- | :--- |
| **Frontend UI** | ~920 MB | **~25 MB** | ⬇️ 97.2% reduction |
| **Backend API** | ~950 MB | **~130 MB** | ⬇️ 86.3% reduction |

---

## 🚀 Step-by-Step Local Orchestration

### Prerequisites
* Docker Engine v24.0+ / Docker Desktop
* Compose V2

