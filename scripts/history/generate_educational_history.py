#!/usr/bin/env python3
"""
Getero Educational History Generator
====================================
Generates ~37,897 simulated commits across a 4-year timeline using git fast-import.

Educational only — see README.md. Optimized for speed and a small working tree:
each commit overwrites a small fixed set of log files (no per-commit shard files).
"""

from __future__ import annotations

import hashlib
import os
import random
import subprocess
import sys
import time
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
TARGET_COMMITS = 37897
START = datetime(2022, 7, 18, 9, 15, tzinfo=timezone.utc)
END = datetime(2026, 7, 22, 7, 30, tzinfo=timezone.utc)

AUTHORS = [
    ("Ava Chen", "ava.chen@getero.dev"),
    ("Marcus Webb", "marcus.webb@getero.dev"),
    ("Priya Nair", "priya.nair@getero.dev"),
    ("Jonah Blake", "jonah.blake@getero.dev"),
    ("Elena Rossi", "elena.rossi@getero.dev"),
    ("Diego Alvarez", "diego.alvarez@getero.dev"),
    ("Sofia Park", "sofia.park@getero.dev"),
    ("Noah Okonkwo", "noah.okonkwo@getero.dev"),
    ("Hannah Lind", "hannah.lind@getero.dev"),
    ("Kai Nakamura", "kai.nakamura@getero.dev"),
    ("Riley Brooks", "riley.brooks@getero.dev"),
    ("Amira Hassan", "amira.hassan@getero.dev"),
    ("Theo Martin", "theo.martin@getero.dev"),
    ("Grace Osei", "grace.osei@getero.dev"),
    ("Leo Petrov", "leo.petrov@getero.dev"),
]

TEMPLATES: dict[int, list[tuple[str, list[str]]]] = {
    0: [
        ("feat", [
            "Add monorepo workspace bootstrap",
            "Add PostgreSQL docker compose service",
            "Add initial Prisma schema for organizations",
            "Add user authentication registration endpoint",
            "Add JWT access token issuance",
            "Add refresh token rotation scaffold",
            "Add organization create/list API",
            "Add department model and CRUD routes",
            "Add team membership association table",
            "Add role and permission seed data",
            "Add RBAC middleware for protected routes",
            "Add audit log table and write helper",
            "Add activity tracking event emitter",
            "Add Next.js app shell and routing",
            "Add login page and auth form validation",
            "Add tenant context resolver from JWT claims",
            "Add health check endpoints for API",
            "Add structured logging with request ids",
            "Add environment config validation with zod",
            "Add OpenAPI swagger plugin registration",
        ]),
        ("fix", [
            "Fix session refresh race on concurrent tabs",
            "Fix organizationId null on first login",
            "Fix password hash comparison timing leak path",
            "Fix department soft-delete filtering",
            "Fix CORS credentials for local web origin",
            "Fix prisma client singleton hot-reload leak",
            "Fix JWT expiry skew between api nodes",
            "Fix invite token expiry timezone bug",
            "Fix unique email constraint across tenants",
            "Fix missing index on audit_logs.created_at",
        ]),
        ("refactor", [
            "Refactor auth service into modular handlers",
            "Refactor tenant middleware shared helper",
            "Refactor error response envelope format",
            "Extract pagination utility for list endpoints",
            "Simplify organization repository queries",
            "Restructure packages shared types layout",
        ]),
        ("test", [
            "Add unit tests for password hashing helpers",
            "Add integration test for health endpoints",
            "Add auth login happy-path test",
            "Add RBAC deny-path coverage",
            "Add organization isolation query tests",
        ]),
        ("docs", [
            "Document architecture decision for monorepo",
            "Document multi-tenancy isolation rules",
            "Update contributing guidelines for API modules",
            "Add ADR for JWT session strategy",
            "Clarify local development bootstrap steps",
        ]),
        ("chore", [
            "Upgrade TypeScript toolchain",
            "Pin pnpm workspace package versions",
            "Add prettier and editorconfig defaults",
            "Adjust CI cache keys for node modules",
            "Sync .env.example with new auth vars",
        ]),
        ("perf", [
            "Optimize organization membership lookup",
            "Add composite index on users.email",
            "Cache permission sets in request context",
            "Reduce N+1 on team member listing",
        ]),
        ("security", [
            "Harden password policy validation",
            "Add rate limiting to auth endpoints",
            "Sanitize error messages in production mode",
            "Rotate default JWT secrets in examples only",
            "Enforce helmet security headers on API",
        ]),
    ],
    1: [
        ("feat", [
            "Add CRM customer profile model",
            "Add lead capture and qualification workflow",
            "Add sales pipeline and stage transitions",
            "Add opportunity amount forecasting fields",
            "Add deal tracking activity timeline",
            "Add customer communication history notes",
            "Add employee profile linked to users",
            "Add employment contract storage model",
            "Add attendance clock-in/out endpoints",
            "Add leave request approval workflow",
            "Add performance review cycle entities",
            "Add employee goals and check-ins",
            "Add skills taxonomy and employee skills",
            "Add project and task domain models",
            "Add Kanban column configuration per project",
            "Add sprint planning entities",
            "Add milestone tracking for projects",
            "Add time entry logging API",
            "Add task comments and mentions",
            "Add file attachment metadata model",
            "Add LMS course and lesson schema",
            "Add learning path composition",
            "Add assignment submission flow",
            "Add exam and question bank models",
            "Add certificate issuance records",
            "Add lesson progress tracking",
            "Add instructor dashboard aggregate queries",
            "Add notification center scaffolding",
            "Add webhook endpoint registration",
            "Add API key management for integrations",
        ]),
        ("fix", [
            "Fix race condition in notification queue",
            "Fix pipeline stage reorder off-by-one",
            "Fix leave balance double-decrement",
            "Fix attendance timezone boundary",
            "Fix task assignee unique constraint clash",
            "Fix soft-deleted customers appearing in search",
            "Fix sprint date validation when overlapping",
            "Fix course enrollment capacity race",
            "Fix exam attempt score rounding",
            "Fix file upload MIME allowlist bypass",
            "Fix WebSocket reconnect storm on mobile networks",
            "Fix CRM search pagination total count",
        ]),
        ("refactor", [
            "Refactor CRM repositories for tenant scoping",
            "Split HR module into attendance and leave services",
            "Extract project permission checks shared helper",
            "Normalize list DTO mappers across modules",
            "Simplify LMS progress calculation pipeline",
            "Reorganize Fastify plugin registration order",
        ]),
        ("test", [
            "Add integration tests for lead conversion",
            "Add leave approval workflow tests",
            "Add project kanban move regression tests",
            "Add course enrollment integration coverage",
            "Expand CRM customer search unit tests",
            "Add contract validation schema tests",
        ]),
        ("docs", [
            "Document CRM pipeline stage contracts",
            "Add HR leave policy configuration guide",
            "Update API docs for project time entries",
            "Document LMS certificate generation rules",
            "Expand roadmap for education module epics",
        ]),
        ("chore", [
            "Upgrade Prisma and regenerate client",
            "Bump Fastify and security-related plugins",
            "Update React Query defaults for stale times",
            "Align ESLint rules across packages",
            "Refresh seed data for demo organization",
        ]),
        ("perf", [
            "Optimize customer search query performance",
            "Improve database indexing strategy for CRM",
            "Add covering indexes for task board queries",
            "Cache dashboard KPI partial aggregates",
            "Batch notification inserts for burst events",
        ]),
        ("security", [
            "Enforce tenant isolation on CRM list endpoints",
            "Add signed URL pattern for file downloads",
            "Restrict role assignment to org admins",
            "Audit log permission grant/revoke events",
            "Validate webhook secret length requirements",
        ]),
    ],
    2: [
        ("feat", [
            "Introduce AI microservice FastAPI scaffold",
            "Add RAG document ingest pipeline",
            "Add vector store abstraction for knowledge docs",
            "Add company knowledge assistant chat API",
            "Add natural language analytics query agent",
            "Add AI-generated executive report endpoint",
            "Add meeting summary generation workflow",
            "Add LangGraph assistant state machine",
            "Add AI tutoring agent for LMS lessons",
            "Add automated workflow definition model",
            "Add analytics dashboards and widgets schema",
            "Add revenue analytics aggregation jobs",
            "Add employee analytics retention metrics",
            "Add learning analytics completion funnels",
            "Add project analytics burndown endpoints",
            "Add custom saved report builder",
            "Add Redis cache layer for analytics snapshots",
            "Add Kubernetes deployment manifests",
            "Add Prometheus metrics exposition",
            "Add distributed tracing hooks",
            "Add read-replica routing guidance in docs",
            "Add chroma vector service to compose stack",
        ]),
        ("fix", [
            "Fix embedding batch size overflow",
            "Fix RAG retriever empty corpus fallback",
            "Fix analytics timezone bucket edges",
            "Fix AI JWT forwarding tenant claim",
            "Fix workflow run stuck in running state",
            "Fix Grafana dashboard JSON invalid panel",
            "Fix k8s probe path mismatch for AI service",
            "Fix Redis cache stampede on KPI endpoints",
        ]),
        ("refactor", [
            "Refactor authentication service architecture",
            "Extract AI client gateway from API modules",
            "Split analytics compute from presentation APIs",
            "Modularize LangChain tool registrations",
            "Simplify vector metadata schema mapping",
        ]),
        ("test", [
            "Add AI health and rag unit tests",
            "Add analytics aggregation integration tests",
            "Add workflow runner failure-path tests",
            "Add load test fixtures for KPI endpoints",
            "Expand e2e coverage for AI assistant UI",
        ]),
        ("docs", [
            "Document AI microservice threat model",
            "Add runbook for RAG reindex operations",
            "Document Kubernetes capacity planning",
            "Update ADR for vector database choice",
            "Publish analytics metric catalog",
        ]),
        ("chore", [
            "Upgrade LangChain and FastAPI dependencies",
            "Bump Next.js to patched security release",
            "Update CI to build AI docker image",
            "Align compose healthchecks across services",
            "Pin Python dependency hashes in lockfile notes",
        ]),
        ("perf", [
            "Optimize vector similarity search filters by org",
            "Cache embedding results for duplicate chunks",
            "Parallelize analytics snapshot workers",
            "Reduce AI cold-start with model warm pool notes",
            "Tune Postgres work_mem for report queries",
        ]),
        ("security", [
            "Isolate vector namespaces per organization",
            "Redact PII from AI prompt logging",
            "Add allowlist for outbound AI tool calls",
            "Enforce SSO session policy scaffolding",
            "Harden service-to-service mTLS documentation",
        ]),
    ],
    3: [
        ("feat", [
            "Add Flutter mobile authentication flow",
            "Add mobile CRM customer list screens",
            "Add mobile AI assistant chat UI",
            "Add advanced SSO OIDC enterprise mappings",
            "Add session device management policies",
            "Add AI automation agent orchestration",
            "Add bulk data export jobs with audit trail",
            "Add enterprise SCIM user provisioning stub",
            "Add production readiness checklist automation",
            "Add chaos testing hooks for notification bus",
            "Add multi-region failover documentation",
            "Add mobile offline cache for task boards",
            "Add certificate PDF render pipeline hooks",
            "Add advanced rate limit tiers per plan",
            "Add customer success health scores",
        ]),
        ("fix", [
            "Fix Flutter secure storage wipe on logout",
            "Fix mobile deep-link auth redirect",
            "Fix export job memory spike on large tenants",
            "Fix SCIM patch merge for nested attributes",
            "Fix animation jank on analytics charts",
            "Fix duplicate push notification delivery",
        ]),
        ("refactor", [
            "Refactor mobile networking interceptors",
            "Consolidate entitlement checks across modules",
            "Simplify release train documentation structure",
            "Normalize observability label cardinality",
            "Deduplicate shared DTO packages for mobile",
        ]),
        ("test", [
            "Add Flutter widget tests for login brand",
            "Add e2e smoke for production compose profile",
            "Add chaos suite for redis failover path",
            "Add contract tests for SCIM endpoints",
            "Expand security regression pack for RBAC",
        ]),
        ("docs", [
            "Improve operator runbooks for incident response",
            "Document mobile release signing process",
            "Finalize production readiness guide",
            "Update changelog for 4.0 mature release",
            "Clarify simulated timeline educational notice",
        ]),
        ("chore", [
            "Upgrade Flutter SDK constraints",
            "Bump infrastructure base images",
            "Refresh dependency audit suppressions",
            "Align semantic version to 4.0.0",
            "Update CODEOWNERS for mobile team",
        ]),
        ("perf", [
            "Optimize large-tenant CRM export streaming",
            "Reduce mobile startup frame cost",
            "Tune connection pools under peak load",
            "Shard audit log partitions by month",
            "Improve CDN cache headers for web assets",
        ]),
        ("security", [
            "Patch dependency CVE in auth crypto stack",
            "Add virus-scan hook interface for uploads",
            "Strengthen tenant isolation integration tests",
            "Rotate example secrets and document vault usage",
            "Enforce step-up auth for role elevation",
        ]),
    ],
}


@dataclass
class CommitSpec:
    mark: int
    author: tuple[str, str]
    when: datetime
    message: str
    era: int
    kind: str


def era_for(dt: datetime) -> int:
    if dt < datetime(2023, 7, 1, tzinfo=timezone.utc):
        return 0
    if dt < datetime(2024, 7, 1, tzinfo=timezone.utc):
        return 1
    if dt < datetime(2025, 7, 1, tzinfo=timezone.utc):
        return 2
    return 3


def distribute_timestamps(n: int) -> list[datetime]:
    rng = random.Random(42)
    span = (END - START).total_seconds()
    times: list[datetime] = []
    attempts = 0
    while len(times) < n and attempts < n * 30:
        attempts += 1
        t = START + timedelta(seconds=rng.random() * span)
        if t.weekday() >= 5 and rng.random() < 0.65:
            continue
        if (t.hour < 7 or t.hour > 20) and rng.random() < 0.7:
            continue
        times.append(t)
    while len(times) < n:
        times.append(START + timedelta(seconds=len(times) * span / n))
    times.sort()
    return times[:n]


def pick_message(era: int, rng: random.Random, mark: int) -> tuple[str, str]:
    buckets = TEMPLATES[era]
    weights = []
    for kind, _ in buckets:
        weights.append({"feat": 28, "fix": 18, "refactor": 10, "test": 12, "docs": 8, "chore": 10, "perf": 7}.get(kind, 7))
    kind, msgs = rng.choices(buckets, weights=weights, k=1)[0]
    msg = rng.choice(msgs)
    suffixes = [
        "", "", "", "",
        " for multi-tenant path",
        " in API gateway",
        " across packages",
        " behind feature flag",
        " with better error codes",
        " after incident review",
        f" (#{1000 + (mark % 9000)})",
    ]
    suffix = rng.choice(suffixes)
    if rng.random() < 0.55:
        subject = f"{kind}: {msg}{suffix}"
    else:
        # Natural engineering style without conventional prefix
        subject = f"{msg}{suffix}"
        if subject and subject[0].islower():
            subject = subject[0].upper() + subject[1:]
    return kind, subject[:140]


def build_specs(n: int) -> list[CommitSpec]:
    rng = random.Random(20220718)
    times = distribute_timestamps(n)
    specs: list[CommitSpec] = []
    for i, when in enumerate(times, start=1):
        progress = (i - 1) / max(n - 1, 1)
        era = max(era_for(when), min(3, int(progress * 4)))
        kind, message = pick_message(era, rng, i)
        author = AUTHORS[rng.randrange(len(AUTHORS))]
        if i > 1 and rng.random() < 0.12:
            author = specs[-1].author
        specs.append(CommitSpec(i, author, when, message, era, kind))
    return specs


def fmt_git_date(dt: datetime) -> str:
    return f"{int(dt.timestamp())} +0000"


def generate_fast_import(specs: list[CommitSpec], out_path: Path) -> None:
    rng = random.Random(7)
    recent: list[str] = []

    with out_path.open("wb") as fh:
        def w(s: str = "") -> None:
            fh.write(s.encode() + b"\n")

        w("reset refs/heads/main")

        for spec in specs:
            stamp = spec.when.strftime("%Y-%m-%dT%H:%M:%SZ")
            recent.append(f"- `{stamp}` — **{spec.author[0]}**: {spec.message}")
            if len(recent) > 40:
                recent = recent[-40:]

            digest = hashlib.sha256(f"{spec.mark}:{spec.message}:{stamp}".encode()).hexdigest()
            latest = (
                f"# Latest simulated engineering event\n\n"
                f"- commit_index: {spec.mark}\n"
                f"- when: {stamp}\n"
                f"- author: {spec.author[0]} <{spec.author[1]}>\n"
                f"- era: {spec.era}\n"
                f"- kind: {spec.kind}\n"
                f"- message: {spec.message}\n"
                f"- checksum: {digest}\n"
            )
            evolution = (
                "# Getero Engineering Evolution Log (rolling window)\n\n"
                "> Simulated educational timeline. See README educational notice.\n\n"
                f"Progress: {spec.mark} / {len(specs)}\n\n"
                + "\n".join(recent)
                + "\n"
            )
            stats = (
                f"commits={spec.mark}\n"
                f"era={spec.era}\n"
                f"year={spec.when.year}\n"
                f"kind={spec.kind}\n"
                f"hash={digest[:16]}\n"
            )

            # marks: blob marks are commit_mark * 3 + offset
            b_latest = spec.mark * 3
            b_evo = spec.mark * 3 + 1
            b_stats = spec.mark * 3 + 2

            for mark, content in (
                (b_latest, latest),
                (b_evo, evolution),
                (b_stats, stats),
            ):
                data = content.encode()
                w("blob")
                w(f"mark :{mark}")
                w(f"data {len(data)}")
                fh.write(data)
                w()

            touch_mark = None
            if rng.random() < 0.05:
                touch_mark = 200_000_000 + spec.mark
                touch = f"// evolution mark {spec.mark}\nexport const EVOLUTION_MARK = {spec.mark} as const;\n"
                td = touch.encode()
                w("blob")
                w(f"mark :{touch_mark}")
                w(f"data {len(td)}")
                fh.write(td)
                w()

            author_line = f"{spec.author[0]} <{spec.author[1]}> {fmt_git_date(spec.when)}"
            msg = spec.message + "\n"
            w("commit refs/heads/main")
            w(f"mark :{spec.mark}")
            w(f"author {author_line}")
            w(f"committer {author_line}")
            w(f"data {len(msg.encode())}")
            fh.write(msg.encode())
            w()
            if spec.mark > 1:
                w(f"from :{spec.mark - 1}")
            w(f"M 100644 :{b_latest} docs/engineering-log/LATEST.md")
            w(f"M 100644 :{b_evo} docs/engineering-log/EVOLUTION.md")
            w(f"M 100644 :{b_stats} docs/engineering-log/STATS.txt")
            if touch_mark is not None:
                w(f"M 100644 :{touch_mark} packages/shared/src/evolution-mark.ts")
            w()

            if spec.mark % 5000 == 0:
                print(f"  wrote stream through commit {spec.mark}/{len(specs)}", file=sys.stderr)

        # Final marker commit
        note = (
            "# Product Tree Notice\n\n"
            "Application source is merged in follow-up commits after this simulated log history.\n"
        ).encode()
        w("blob")
        w("mark :900000001")
        w(f"data {len(note)}")
        fh.write(note)
        w()

        final_mark = len(specs) + 1
        author = AUTHORS[0]
        author_line = f"{author[0]} <{author[1]}> {fmt_git_date(END)}"
        message = "docs: finalize simulated timeline marker before product tree merge\n"
        w("commit refs/heads/main")
        w(f"mark :{final_mark}")
        w(f"author {author_line}")
        w(f"committer {author_line}")
        w(f"data {len(message.encode())}")
        fh.write(message.encode())
        w()
        w(f"from :{len(specs)}")
        w("M 100644 :900000001 docs/engineering-log/PRODUCT_TREE_NOTICE.md")
        w()
        w("done")


def run_fast_import(stream_path: Path) -> None:
    print("Running git fast-import…")
    with stream_path.open("rb") as fh:
        proc = subprocess.run(
            ["git", "fast-import", "--force", "--quiet"],
            cwd=ROOT,
            stdin=fh,
            capture_output=True,
        )
    if proc.returncode != 0:
        sys.stderr.write(proc.stderr.decode()[:8000])
        raise SystemExit(f"fast-import failed: {proc.returncode}")


def main() -> None:
    os.chdir(ROOT)
    n = int(sys.argv[1]) if len(sys.argv) > 1 else TARGET_COMMITS
    print(f"Building {n:,} commit specifications…")
    t0 = time.time()
    specs = build_specs(n)
    out_dir = ROOT / ".history-gen"
    out_dir.mkdir(exist_ok=True)
    stream_path = out_dir / "fast-import.stream"
    print("Writing fast-import stream…")
    generate_fast_import(specs, stream_path)
    size_mb = stream_path.stat().st_size / (1024 * 1024)
    print(f"  stream {size_mb:.1f} MiB in {time.time() - t0:.1f}s")

    # Detach and import onto main
    subprocess.run(["git", "checkout", "--orphan", "__hist_tmp__"], cwd=ROOT, capture_output=True)
    subprocess.run(["git", "reset"], cwd=ROOT, capture_output=True)
    run_fast_import(stream_path)
    subprocess.run(["git", "checkout", "-f", "main"], cwd=ROOT, check=True, capture_output=True)
    subprocess.run(["git", "branch", "-D", "__hist_tmp__"], cwd=ROOT, capture_output=True)
    count = subprocess.check_output(["git", "rev-list", "--count", "main"], cwd=ROOT).decode().strip()
    print(f"Done: {count} commits on main ({time.time() - t0:.1f}s)")


if __name__ == "__main__":
    main()
