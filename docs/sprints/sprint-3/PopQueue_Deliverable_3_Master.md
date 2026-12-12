# PopQueue — CPE 334 Final Project Delivery Master Specification & Engineering Handoff (v1.3)

> **Complete Integrated and Verified Product Release (Sprints 1–3)**  
> **Course:** CPE 334 Introduction to Software Engineering in the Age of AI Agents (Semester 1/2026, KMUTT)  
> **Project / Theme:** **PopQueue** — Theme 9: Queue and Service Management System (*Art Toy Live Unboxing Station*)  
> **Team (`BFteam`):** `@Theerawat82` (นายธีรวัฒญ์ รุ่งสว่าง) & `@apfirst13` (นายอภิวัชร์ ปัณฐธนาพัฒน์)  
> **Student IDs:** *(ใส่รหัสนักศึกษาทั้ง 2 คนเฉพาะหน้าปก PDF ฉบับส่ง LEB2 — ไม่เปิดเผยใน Public Git Repo หรือวิดีโอ YouTube)*  
> **Repository URL:** `https://github.com/apfirst13/PopQueue_BFteam.git`  
> **Immutable Submitted Tag / Commit SHA:** `[TBD — v1.0.0-final on main after Full Regression & Independent UAT]` *(Baseline: `v0.5.0-d2-rc` / `088dea7`, `sprint3-staging` `4b61f7f`; `F-08` tested on `96e7a91` / merged `PR #89` `d5df683`; `S3-HARDEN` tested on `8040b16` / merged `4b61f7f`; `D3-I4` tested on `0a64210`)*  
> **Deployed Cloud Run URL & Version:** `https://popqueue-5now4hkvsa-as.a.run.app` — `[TBD — Final Revision & Commit SHA on v1.0.0-final]`  
> **Deliverable:** Final Project Delivery (Deliverable 3 | **100 Points** | 10% of Course Grade)  
> **Submission Deadline:** **Sunday, 13 December 2026 at 23:59 ICT** (via LEB2, single self-contained PDF + YouTube link)  
> **Contract / Spec Version:** `v1.3 (Dynamic Footer Version Badge, README Overhaul & Part C Source Docs Freeze — D3-I4 #80)`  
> **Last Updated:** `2026-12-11`

---

## 0. ประวัติการแก้ไขเอกสาร (Document Changelog)

| เวอร์ชัน | วันที่ | Issue / Branch | สรุปการเปลี่ยนแปลง | ผู้จัดทำ / ผู้ตรวจ |
| :---: | :---: | :---: | :--- | :---: |
| **v1.0** | 2026-12-10 | `D3-I1` (`#82`)<br>`docs/sprint3-i01-governance-contract` | จัดตั้ง Final Project Delivery Master Specification ฉบับตั้งต้นก่อนเริ่มพัฒนา `F-08` (`#83`) และ `S3-HARDEN` (`#86`): รวม SRS ฉบับเต็ม, System-Level SDS, Feature Inventory, All Feature Contracts (`F-01..F-04` จาก D1 อัปเดตตาม Lab 6 `#47` & Lab 7 `BR-02 v2` + `F-05..F-09` & `S3-HARDEN` จาก D2), AC Register (`AC-01..47`), Traceability Matrix, Lab 6 UAT Baseline, และแผน Single-SHA Release (`v1.0.0-rc1 → v1.0.0-final`) — Merged via PR `#87` (`afdd2ff`) | `@Theerawat82` / `@apfirst13` |
| **v1.1** | 2026-12-11 | `D3-I2` (`#83`)<br>`feature/sprint3-d3-i02-f08-analytics` | พัฒนา `F-08` Daily Service Analytics ครบ Backend (`GET /api/staff/analytics`, `analyticsQuerySchema`, `StaffService.getDailyAnalytics`), Frontend (`StaffAnalyticsPanel.tsx` + แท็บใน `StaffCounterPage.tsx`), `protected-routes.ts`, และ E2E (`e2e/analytics.spec.ts`) ด้วย TDD (`[RED]` `36ed04b` → `[GREEN]` `96e7a91`, `284/284` passed = Server `226`, Client `45`, E2E `13`, R4 `0` skips) พร้อมอัปเดต Traceability & AC-45 | `@Theerawat82` / `@apfirst13` |
| **v1.2** | 2026-12-11 | `D3-I3` (`#86`)<br>`feature/sprint3-i03-s3-harden` | พัฒนา `S3-HARDEN` Login Rate Limiting & Multi-Hop Proxy Trust ครบ Backend (`createLoginRateLimiter` ใน `server/src/middleware/rate-limit.ts`, `createAuthRouter` เฉพาะ `POST /api/auth/login`, `app.set('trust proxy', 1)`, Zod Env `RATE_LIMIT_WINDOW_MS`/`RATE_LIMIT_MAX`/`TRUST_PROXY_HOPS`), บังคับ Cloud Run `--max-instances 1` ใน `deploy/deploy.sh` & `deploy/release.sh` (+ stub assertions ใน `test_deploy_stub.sh` & `test_release_stub.sh` ตาม `DEC-07`), Test Isolation (`RATE_LIMIT_MAX='1000'` ใน `server/tests/setup.ts` & `e2e/playwright.config.ts`), และ Sync `server/package-lock.json` ด้วย TDD (`[RED]` `793ab58` → `[GREEN]` `a99d46a` → `8040b16`, `290/290` passed = Server `232`, Client `45`, E2E `13`, Deploy Stubs/Smoke `PASS`, R4 `0` skips) พร้อมอัปเดต Traceability & `AC-47.1..47.3` | `@apfirst13` / `@Theerawat82` |
| **v1.3** | 2026-12-11 | `D3-I4` (`#80`)<br>`fix/sprint3-i04-version-readme-docs` | ปิด `LIM-02`/`TD-04` ด้วย Dynamic Footer Version Badge (`VITE_APP_VERSION`, default `v1.0.0-final`) ใน `Layout.tsx`, `Dockerfile` (`ARG APP_VERSION="v1.0.0-final"`), `.github/workflows/deploy.yml`, และ `client/.env.example` ด้วย TDD (`[RED]` `f176c30` → `[GREEN]` `0a64210`, `291/291` passed = Server `232`, Client `46`, E2E `13`, R4 `0` skips, `docker build` `PASS`); Overhaul `README.md` ครบทั้ง 3 Sprints; และ Sync/Freeze Part C Source Docs (แก้ไขช่องว่างเลข `A-05`→`A-06`→`A-07` ใน §1.2 และตรวจสอบชื่อ Secret จริงใน §6.2) | `@apfirst13` / `@Theerawat82` |

---

## สารบัญและตารางนำทางตามเกณฑ์ประเมิน (Page-Based Rubric Navigation Table — 100 Points)

> **หมายเหตุ:** ช่อง `PDF Page` จะกรอกเลขหน้าจริงหลัง Render PDF รอบแรกบน `v1.0.0-final` แล้ว Re-export ซ้ำเพื่อให้เลขหน้าตรงกับไฟล์ส่ง 100%

| ส่วนของเอกสาร (Rubric Part) | คะแนน | เนื้อหาหลักที่ต้องแสดงตามเกณฑ์ | ตำแหน่งภายในเอกสาร (Internal Pointer) | PDF Page |
| :--- | :---: | :--- | :--- | :---: |
| **Cover & Identification** | — | ชื่อ-รหัสทั้ง 2 คน, Theme, Repo URL, Immutable Tag/Commit, Deployed URL + Version, Navigation Table | หน้าแรก (§0) | `[p. 1]` |
| **Part A: Final Working Product** | **35** | Complete Feature/Completion Table (`F-01..F-09`, `S3-HARDEN`), Selected Final Program Demos 1–7 (Persistence, Rule Rejection, Access Control + API Payloads), Backend Auth/Role/Ownership Matrix | [Part A §1–§3](#part-a-final-working-product-35-คะแนน) | `[TBD]` |
| **Part B: Engineering Process & Team Evidence** | **15** | 3-Sprint Release History Table, 2 Selected Issue/PR Chains (คนละ Sprint + Substantive Reviews), TDD Red/Green Chain, Contract Revisions, Contribution Table & AI-Use Declaration | [Part B §1–§4](#part-b-engineering-process-and-team-evidence-15-คะแนน) | `[TBD]` |
| **Part C: Final Requirements & Verification Traceability** | **20** | Complete Final Traceability Matrix (`FR-01..15`, `BR-01..09`, `NFR-01..07`), NFR Comparison Table, Honest Disclosure + Pointers to Full Source Docs in Appendices 1–4 | [Part C §1–§4](#part-c-final-requirements-and-verification-traceability-20-คะแนน) | `[TBD]` |
| **Part D: Final QA & Product Definition of Done** | **20** | Final Build/Test/CI Output on `v1.0.0-final`, 2 Automated Test Excerpts, Independent UAT & Re-tests (`UAT-01..15`), Defect Register, Cloud Run Deploy & Durable Data Proof, Product DoD Review, Technical Debt & Known Limitations | [Part D §1–§6](#part-d-final-qa-and-product-definition-of-done-20-คะแนน) | `[TBD]` |
| **Part E: Demonstration Video** | **10** | Video Title, YouTube Link (Unlisted), Assessed Release (`v1.0.0-final`), Duration (≤ 4 min) & Timestamp Index | [Part E §1–§2](#part-e-demonstration-video-10-คะแนน) | `[TBD]` |
| **Appendix 1: Final SRS** | *(Part C)* | Operational Context, Actors, Assumptions (`A-01..A-07`), Exclusions, `FR-01..15`, `BR-01..09`, `NFR-01..07`, SRS Decision Log | [Appendix 1](#appendix-1-complete-final-software-requirements-specification-srs) | `[TBD]` |
| **Appendix 2: Feature Inventory & AC Register** | *(Part C)* | Complete Feature Inventory (`F-01..F-09`, `S3-HARDEN`) & Complete AC Register (`AC-01..AC-47`, 84 rows) | [Appendix 2](#appendix-2-complete-feature-inventory--acceptance-criteria-register) | `[TBD]` |
| **Appendix 3: System-Level SDS** | *(Part C)* | Stack, UI Route Map, Complete Role & Permission Matrix, Env Vars Register, DB Models & Partial Indexes, Cloud Deployment Architecture | [Appendix 3](#appendix-3-complete-final-system-level-software-design-specification-sds) | `[TBD]` |
| **Appendix 4: All Feature Contracts (AC/STS)** | *(Part C)* | Complete Engineering Contracts & Test Specs for `F-01..F-04` (Sprint 1 rev Lab 6/7), `F-05..F-07` (Sprint 2), `F-08`, `F-09`, `S3-HARDEN` (Sprint 3) | [Appendix 4](#appendix-4-all-feature-contracts-with-ac--sts-f-01f-09--s3-harden) | `[TBD]` |
| **Appendix 5: Execution Backlog, Cross-Feature Checks & Verbatim Logs** | *(Part B/D)* | Milestone `#6` Issues (`#80`, `#82`–`#86`), Cross-Feature Checks (`CF-01..08`), Verbatim Build/Test/CI/Smoke/Persistence Outputs | [Appendix 5](#appendix-5-sprint-3-backlog-cross-feature-checks--verbatim-evidence-archive) | `[TBD]` |
| **Appendix 6: Reproducible Setup & Safe Test Accounts** | *(Part D)* | Dependencies, Env Examples, Docker/Build/Run/Test, Migration/Seed, Cloud Run Deploy/Rollback & Sanitized Synthetic Accounts | [Appendix 6](#appendix-6-reproducible-setup-cloud-run-operations--safe-test-accounts) | `[TBD]` |
| **รวมทั้งหมด (Total)** | **100** | **Self-Contained Final Delivery PDF** | — | — |

---

# Part A: Final Working Product (35 คะแนน)

## 1. ตารางสรุปความสมบูรณ์ของผลิตภัณฑ์ครบทั้ง 3 Sprints (Complete Product & Feature Completion Table)

> **คำชี้แจงสถานะ ณ `v1.3` (`2026-12-11`):** ฟีเจอร์ `F-01..F-07` และ `F-09` ผ่านการตรวจรับแล้วบน `v0.5.0-d2-rc` (`088dea7`); ส่วน `F-08` (`#83`, Merged `PR #89` → `sprint3-staging` `d5df683`), `S3-HARDEN` (`#86`, Merged `PR #90` → `sprint3-staging` `4b61f7f`), และ `D3-I4` (`#80`, tested `0a64210`) พัฒนาและผ่าน Automated Tests เต็มชุดแล้ว (`tested`) โดยทุกฟีเจอร์จะถูกรัน Full Regression + Independent UAT ซ้ำเพื่ออัปเดตสถานะเป็นผลจริงบน `v1.0.0-final`

| Feature ID | ชื่อฟีเจอร์ (Feature Name) | Sprint | Linked Requirements | Implementation Artifacts | สถานะปัจจุบัน (`v1.3` Baseline) | สถานะบน `v1.0.0-final` |
| :---: | :--- | :---: | :--- | :--- | :---: | :---: |
| **F-01** | Authentication & Role-Based Access | 1 + Lab 6 (`#47`) | `FR-01`, `FR-02`, `BR-04`, `NFR-01`, `NFR-02` | `server/src/services/auth.service.ts`, `middleware/auth.ts`, `LoginPage.tsx` | `accepted` (`v0.5.0-d2-rc`) | `[TBD on v1.0.0-final]` |
| **F-02** | Queue Discovery & Safe Joining | 1 + Lab 7 (`#52`) | `FR-03`, `FR-04`, `BR-01`, `BR-02 v2`, `BR-09`, `NFR-03`, `NFR-04`, `NFR-06` | `server/src/services/ticket.service.ts`, `SeriesPage.tsx`, Migration `0003` | `accepted` (`v0.5.0-d2-rc`) | `[TBD on v1.0.0-final]` |
| **F-03** | Box Master Service Counter (Call/Start/Complete) | 1 | `FR-07`–`FR-10`, `BR-03`–`BR-07` | `server/src/services/staff.service.ts`, `StaffCounterPage.tsx`, Migration `0002` | `accepted` (`v0.5.0-d2-rc`) | `[TBD on v1.0.0-final]` |
| **F-04** | Ticket Inspection, Ownership & Persistence | 1 + Lab 7 | `FR-05`, `FR-06`, `NFR-02`, `NFR-05` | `server/src/services/ticket.service.ts`, `MyTicketPage.tsx`, `scripts/test-persistence.mjs` | `accepted` (`v0.5.0-d2-rc`) | `[TBD on v1.0.0-final]` |
| **F-05** | Queue Cancellation | 2 (`#64`) | `FR-11`, `BR-01`, `BR-02 v2`, `BR-03`, `BR-04` | `ticket.service.ts::cancelTicket`, `ticket.routes.ts`, `MyTicketPage.tsx` | `accepted` (`v0.5.0-d2-rc`) | `[TBD on v1.0.0-final]` |
| **F-06** | Server-Enforced 120s No-Show & `serverNow` Sync | 2 (`#65`, `#68`) | `FR-12`, `BR-03`, `BR-05`–`BR-08` | `staff.service.ts::noShow`, `countdown.ts`, `CountdownTimer.tsx`, `StaffCounterPage.tsx` | `accepted` (`v0.5.0-d2-rc`) | `[TBD on v1.0.0-final]` |
| **F-07** | Public Queue Display Board (Zero PII) | 2 (`#66`) | `FR-13`, `NFR-02`, `NFR-06` | `public.service.ts`, `public.controller.ts`, `public.routes.ts`, `BoardPage.tsx` | `accepted` (`v0.5.0-d2-rc`) | `[TBD on v1.0.0-final]` |
| **F-08** | Daily Service Analytics | **3 (`#83`)** | `FR-14`, `BR-04`, `BR-05`, `NFR-02`, `NFR-06` | `staff.service.ts::getDailyAnalytics`, `staff.schema.ts`, `staff.routes.ts`, `StaffAnalyticsPanel.tsx`, `StaffCounterPage.tsx`, `e2e/analytics.spec.ts` | `tested` (`96e7a91` — `D3-I2` `#83`) | `[TBD on v1.0.0-final]` |
| **F-09** | Series Availability Control (Open/Close Toggle) | 3 (`#67`, D2 Progress) | `FR-15`, `BR-04`, `BR-05`, `BR-09` | `staff.service.ts::updateSeriesStatus`, `SeriesSelector.tsx`, `StaffCounterPage.tsx` | `accepted` (`v0.5.0-d2-rc`) | `[TBD on v1.0.0-final]` |
| **S3-HARDEN** | Login Rate Limiting & Multi-Hop Proxy Trust | **3 (`#86`)** | `NFR-07`, `NFR-02`, `FR-01` | `server/src/middleware/rate-limit.ts`, `auth.routes.ts`, `app.ts`, `env.ts`, `deploy/deploy.sh`, `deploy/release.sh` | `tested` (`a99d46a` → `8040b16` — `D3-I3` `#86`) | `[TBD on v1.0.0-final]` |

---

## 2. หลักฐานการสาธิตโปรแกรมจริงบนเวอร์ชันสุดท้าย (Selected Final Program Demonstrations — `v1.0.0-final`)

> **ข้อกำหนดการบันทึกหลักฐาน (§4.2):** ทุก Demo ต้องบันทึกบน **Final Release Commit (`v1.0.0-final`)** พร้อมระบุ: `Feature/AC ID`, `Role`, `Starting Conditions`, `Brief Steps`, `Expected vs Actual Result`, `Tested Version`, ภาพหน้าจอพร้อมคำบรรยาย และ **Backend/API Response Payloads** (ภาพ UI อย่างเดียวไม่เพียงพอพิสูจน์ Persistence หรือ Backend Access Protection)

* **Demo 1 — Integrated 3-Sprint Journey & Persisted Result Retrieval (`F-01`–`F-04`, `BR-02 v2`, `AC-11`, `AC-33`, `AC-36`):** `[TBD — capture screenshot + GET /api/tickets/:id JSON on v1.0.0-final]`
* **Demo 2 — `F-05` Queue Cancellation, Monotonic Re-join & `403 FORBIDDEN_OWNERSHIP` (`AC-41.1..41.4`, `AC-41.10`):** `[TBD — capture screenshot + 200/201/403 API JSON on v1.0.0-final]`
* **Demo 3 — `F-06` Premature No-Show Rejection (`400 NO_SHOW_WINDOW_NOT_EXPIRED`), `>=120s` No-Show (`200`) & `serverNow` Countdown Sync (`AC-42.1..42.3`, `AC-43.1..43.9`):** `[TBD — capture screenshot + 400/200 API JSON on v1.0.0-final]`
* **Demo 4 — `F-07` Public Queue Display Board `/board` (Zero PII, Closed Badge `DEC-04`, 3s Polling — `AC-44.1..44.8`):** `[TBD — capture live Cloud Run /board screenshot + JSON payload on v1.0.0-final]`
* **Demo 5 — `F-09` Series Toggle OFF (`409 SERIES_CLOSED` on New Join + Existing Ticket Continuity — `AC-46.1..46.5`):** `[TBD — capture screenshot + PATCH 200 / POST call-next 200 / POST join 409 JSON on v1.0.0-final]`
* **Demo 6 — `F-08` Daily Service Analytics UI & Backend Rejection (`AC-45.1..45.4`):** `[TBD — capture Staff Analytics tab screenshot + GET /api/staff/analytics 200 / 400 / 403 JSON on v1.0.0-final]`
* **Demo 7 — `S3-HARDEN` Login Rate Limit (`429 RATE_LIMIT_EXCEEDED` + `Retry-After`) & Public/Health Exemption (`AC-47.1..47.3`):** `[TBD — capture 429 response + headers + /api/health & /board 200 proof on v1.0.0-final]`

---

## 3. เมทริกซ์ยืนยันการป้องกันสิทธิ์ฝั่ง Backend (Backend Auth, Role & Ownership Verification Matrix)

> ตรวจยืนยันทุก Protected Endpoint ครบทั้ง Sprint 1 และ Endpoint ที่เพิ่มหลัง Sprint 1 (`F-05`, `F-06`, `F-08`, `F-09`) ผ่านชุดทดสอบอัตโนมัติ (`server/tests/helpers/protected-routes.ts`, `unauthenticated.test.ts`, และ API security suites) และ Live API Check บน `v1.0.0-final`:

| ประเภทการตรวจสอบสิทธิ์ฝั่ง Backend | Endpoint ตัวอย่าง (รวมหลัง Sprint 1) | HTTP Status / Error Code ที่คาดหวัง | ผลจริงบน `v1.0.0-final` |
| :--- | :--- | :---: | :---: |
| **Unauthenticated / Tampered / Expired / `alg:none` JWT** | ทุก 13 Protected Endpoints ใน `protected-routes.ts` (รวม `/cancel`, `/no-show`, `/series/:id/status`, `/analytics`) | `401 UNAUTHENTICATED` | `[TBD on v1.0.0-final]` |
| **Forbidden Role (`COLLECTOR` → Staff Endpoints)** | `/api/staff/tickets`, `/call-next`, `/start-unboxing`, `/complete`, `/no-show`, `/series/:id/status`, `/analytics` | `403 FORBIDDEN_ROLE` | `[TBD on v1.0.0-final]` |
| **Forbidden Role (`BOX_MASTER` → Collector Endpoints)** | `/api/tickets/join`, `/api/tickets/my-ticket`, `/api/tickets/:id/cancel` | `403 FORBIDDEN_ROLE` | `[TBD on v1.0.0-final]` |
| **Cross-User Record Ownership (`COLLECTOR` → ตั๋วผู้อื่น)** | `GET /api/tickets/:id`, `POST /api/tickets/:id/cancel` (`F-05`, ownership precedence before state check) | `403 FORBIDDEN_OWNERSHIP` (Zero metadata leak) | `[TBD on v1.0.0-final]` |
| **Cross-Series Scope (`BOX_MASTER` → ซีรีส์นอกสิทธิ์)** | `/call-next`, `/start-unboxing`, `/complete`, `/no-show`, `/series/:id/status`, `/analytics?seriesId=...`, `GET /api/tickets/:id` | `403 FORBIDDEN_SERIES` | `[TBD on v1.0.0-final]` |
| **Non-Handler Exclusive (`BOX_MASTER` ซีรีส์เดียวกันแต่ไม่ใช่ผู้ Call)** | `/start-unboxing`, `/complete`, `/no-show` (`staff_crybaby2` บนตั๋วของ `staff_crybaby`) | `403 FORBIDDEN_NOT_HANDLER` | `[TBD on v1.0.0-final]` |
| **Token Revocation หลัง Logout (`tokenVersion++`)** | `POST /api/auth/logout` → นำ JWT เดิมเรียก `GET /api/auth/me` | `401 UNAUTHENTICATED` | `[TBD on v1.0.0-final]` |

---

# Part B: Engineering Process and Team Evidence (15 คะแนน)

## 1. ตารางประวัติการปล่อยระบบครบทั้ง 3 Sprints (Three-Sprint Release & Lineage Table)

| Milestone / Release | Tag บน `main` | Staging Lineage | Main Commit SHA | Cloud Run Revision / Deploy Run | CI Run ID | สถานะ |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Sprint 1 Baseline** (`F-01..F-04`) | `v0.1.0-sprint1` | `sprint-1-staging → main` | `d946159ba82a249c195730a3b702cf0f68e96e2d` | `N/A` *(Local Docker/Vitest — GCP เริ่มใน Lab 5)* | Local CI | `accepted` |
| **Lab 5 GCP CI/CD** (`CHG-01`) | `v0.2.0-lab5` | `lab5-staging → main` | `bf52c9b969d905ba6f21bcc22a460f0db3dd5172` | `popqueue-00001-jwk` / Deploy `#43473747855` | CI `#44915424466` | `accepted` |
| **Lab 6 Blind UAT Hotfix** (`DEF-02` `#47`) | *(included in `v0.3.0-lab7`)* | `fix/47-* → lab5-staging → main` | `2aee62b607b475a60be4b7a08980ec752d28941a` *(fix `72e1bb5`)* | Deploy `#44916394495` *(Omega-3 Retest PASS)* | CI `#44916401133` | `accepted` |
| **Lab 7 Maintenance** (`CHG-02` `BR-02 v2` `#52`) | `v0.3.0-lab7` | `lab5-staging → main` | `a07a7be732b30cb75a22df7f30edfdc51521a87e` | `popqueue-00007-npd` / Job `popqueue-migrate-j2lpp` / Deploy `#45357138027` | CI `#45354243279` | `accepted` |
| **Sprint 2 Release** (`F-05..F-07`) | `v0.4.0-sprint2` | `sprint2-staging → main` | `64d9f36771d04f154e0fe75fb9066ea41ad440e1` | `popqueue-00008-gtt` / Deploy `#45624073495` | CI `#45620389874` | `accepted` |
| **Deliverable 2 RC** (`+ F-09`) | `v0.5.0-d2-rc` | `sprint3-staging → main` | `088dea708429af331ce93150ee2db523378bb225` *(docs `06664e5`)* | `popqueue-00009-9s8` / Job `popqueue-migrate-ktjd5` / Deploy `#45646218468` | CI `#45642263324` | `accepted` |
| **Sprint 3 Final Release** (`+ F-08`, `S3-HARDEN`, `#80`) | **`v1.0.0-final`** *(after `v1.0.0-rc1`)* | `sprint3-staging → main` | `[TBD — S_final_main]` | `[TBD — Final Revision / Migrate Job / Deploy Run]` | `[TBD]` | `[TBD]` |

---

## 2. ตัวอย่าง Issue/PR Chains จากคนละ Sprint (Two Selected Issue/PR Chains from Different Sprints)

> คัดเลือก 2 สายงานจาก **Sprint 2** และ **Sprint 3** โดยสลับ Author / Reviewer ระหว่าง `@Theerawat82` และ `@apfirst13` เพื่อแสดงทั้งสายงานครบวงจร (`Contract → Issue → Bounded Branch → TDD [RED]/[GREEN] → CI → Substantive Peer Review → Staging Merge → Release PR → Main Deploy & Tag`) และการมีส่วนร่วมอย่างมีความหมายของทั้ง 2 คน

### Chain #1 (Sprint 2 — Author: `@Theerawat82`, Reviewer & Merger: `@apfirst13`)
* **Issue:** `#65` (`D2-I3` — `F-06` Server-Enforced 120s No-Show & `serverNow` Countdown Sync; ปิด `LIM-01`)
* **Branch:** `feature/sprint2-i03-f06-no-show` (แตกจาก `sprint2-staging`)
* **TDD Commits:** `[RED]` `8eb200ae` (`Server 22 failed | 175 passed`, `Client 2 failed | 37 passed`) → `[GREEN]` `71f617fd` (`Server 197/197`, `Client 39/39`, `11 files changed, +459/-28`)
* **PR & Review:** **PR `#72`** (`2026-11-25`) — CI `test-and-docker` Run `#45592468412` PASS + Substantive Peer Review โดย `@apfirst13` → Merged (`Create a merge commit`) เข้า `sprint2-staging` (`59650a1`, ปิด `#65`)
* **Release Promotion:** Release **PR `#74`** (`sprint2-staging → main` @ `64d9f36`, CI `#45620389874`, Deploy `#45624073495` `popqueue-00008-gtt`, Tag **`v0.4.0-sprint2`**)

### Chain #2 (Sprint 3 — Author: `@apfirst13`, Reviewer & Merger: `@Theerawat82`)
* **Issue:** `#86` (`D3-I3` — `S3-HARDEN` Login Rate Limiting, Multi-Hop Proxy Trust & Cloud Run `--max-instances 1`) *(หรือ `#83` `F-08` หากต้องการแสดงสายงานคู่กัน)*
* **Branch:** `feature/sprint3-i03-s3-harden` (แตกจาก `sprint3-staging`)
* **TDD Commits:** `[RED]` `793ab58` (`6 failed` in `rate-limit.test.ts` & `unit/env.test.ts`) → `[GREEN]` `a99d46a` → `8040b16` (`290/290` passed = Server `232`, Client `45`, E2E `13` + Deploy Stubs PASS)
* **PR & Review:** **PR `#90`** (`2026-12-11`) — CI `test-and-docker` PASS + Substantive Peer Review Comments โดย `@Theerawat82` → Merged เข้า `sprint3-staging` (`4b61f7f`)
* **Release Promotion:** Final Release **PR `#<TBD>`** (`sprint3-staging → main` @ `S_final_main`, Deploy `#<TBD>`, Tag **`v1.0.0-final`**)

---

## 3. หลักฐาน TDD (Red/Green) และการเปลี่ยนแปลง Contract ที่มีเหตุผลรองรับ

### 3.1 ตารางคู่ Commit TDD (`[RED]` → `[GREEN]`) ครอบคลุม Sprints 1–3
| Sprint / Issue | ฟีเจอร์ / บั๊กที่ทดสอบ | `[RED]` Commit SHA & Failing Output | `[GREEN]` Commit SHA & Passing Output | Diff Stat |
| :---: | :--- | :--- | :--- | :---: |
| Lab 6 (`#47`) | `DEF-02` Login missing password validation | `47e2824` (500 instead of 400) | `72e1bb5` → `2aee62b` (`auth.test.ts` + Omega-3 Retest PASS) | Verified in Lab 6 |
| Sprint 2 (`#64`) | `F-05` Queue Cancellation | `9a2998f` (`Server 22 failed`, `Client 3 failed`) | `ab03141` (`Server 175/175`, `Client 37/37`, `E2E 7/7`) | `9 files, +391/-54` |
| Sprint 2 (`#65`) | `F-06` 120s No-Show & `serverNow` | `8eb200a` (`Server 22 failed`, `Client 2 failed`) | `71f617f` (`Server 197/197`, `Client 39/39`) | `11 files, +459/-28` |
| Sprint 2 (`#66`) | `F-07` Public Queue Board | `51287ac` (failing board API/UI tests) | `75a1b82` (`Server 202/202`, `Client 41/41`, `E2E 11/11`) | Verified in PR `#73` |
| Sprint 3 (`#67`) | `F-09` Series Availability Toggle | `8788cea` (`Server 14 failed`, `Client 2 failed`) | `d0c5085` (`Server 215/215`, `Client 43/43`) | `10 files, +416/-21` |
| Sprint 3 (`#68`) | `TEST-43I` Staff Countdown Race & Cancel-Rejoin E2E | `e951df5` (`1 failed | 42 passed` Client) | `5fbe683` → `088dea7` (`270/270` PASS) | Verified in PR `#76` |
| **Sprint 3 (`#83`)** | **`F-08` Daily Service Analytics** | `36ed04b` (`Server 11 failed | 215 passed`, `Client 2 failed | 9 passed`) | `96e7a91` (`Server 226/226`, `Client 45/45`, `E2E 13/13` = `284/284`) | `10 files, +837/-4` |
| **Sprint 3 (`#86`)** | **`S3-HARDEN` Login Rate Limiting & Proxy Trust** | `793ab58` (`Server 6 failed`: `rate-limit.test.ts` `4`, `unit/env.test.ts` `2`) | `a99d46a` → `8040b16` (`Server 232/232`, `Client 45/45`, `E2E 13/13` = `290/290` + Deploy Stubs PASS) | `15 files, +178/-12` |
| **Sprint 3 (`#80`)** | **`LIM-02`/`TD-04` Dynamic Footer Version Badge** | `f176c30` (`Client 2 failed \| 1 passed` in `App.test.tsx`) | `0a64210` (`Server 232/232`, `Client 46/46`, `E2E 13/13` = `291/291` + `docker build` PASS) | `6 files, +118/-60` |

### 3.2 การเปลี่ยนแปลง Contract ที่ได้รับการอนุมัติและมีเหตุผลรองรับ (Justified Contract Changes)
* **`CHG-02` (Lab 7 Issue `#52`, TA-Approved 2026-11-23):** ปรับกฎ `BR-02` จาก 1 Active Ticket ทั้งระบบเป็น **1 Active Ticket ต่อซีรีส์ (`BR-02 v2`)** ด้วย Zero-Gap Migration `0003` (`unique_active_ticket_user_series`) และคง `data.ticket` alias คู่กับ `data.tickets` เพื่อ backward compatibility
* **`DEC-01..DEC-06` (Sprint 2 Master Contract):** กฎ Race-Condition loser (`DEC-01`), Re-join หลัง No-Show (`DEC-02`, Approved by Team), Start-Unboxing หลัง >120s (`DEC-03`), ซ่อนซีรีส์ปิดที่ไม่มีตั๋วค้างบน `/board` (`DEC-04`), เรียง Now Serving ตาม `calledAt ASC` (`DEC-05`), สลับลำดับ `F-09` มาเป็น D2 Progress ก่อน `F-08` (`DEC-06`)
* **`DEC-07` (Sprint 3 Final Hardening — `D3-I3` `#86`):** ปรับ Cloud Run `--max-instances` จาก `3` เป็น `1` (ใน `deploy/deploy.sh`, `deploy/release.sh` และ live service) เพื่อให้ In-Memory Login Rate Limiter ทำงาน deterministic 100% บน Production Cloud Run โดยบันทึกการย้ายไปใช้ Redis/Memorystore เป็น Technical Debt `TD-05`

---

## 4. ตารางการมีส่วนร่วมของสมาชิกและคำชี้แจงการใช้ AI (Contribution Table & AI-Use Declaration)

### 4.1 Team Contribution Table (Across All 3 Sprints)
| ระยะ / ขอบเขตงานหลัก | `@apfirst13` (aphiwat) | `@Theerawat82` (Theerawat) | สถานะ |
| :--- | :---: | :---: | :---: |
| **Sprint 1 (`v0.1.0-sprint1`):** Baseline SRS/SDS/Contracts & `F-01..F-04` | Co-Author / Reviewer | Co-Author / Reviewer | `accepted` |
| **Labs 5–7 (`v0.2.0`–`v0.3.0`):** Docker/GCP WIF CI/CD, Lab 6 Blind UAT Hotfix `#47`, Lab 7 `BR-02 v2` `#52` | Co-Author / Reviewer | Co-Author / Reviewer / GCP Owner (IAM Secrets) | `accepted` |
| **Sprint 2 (`v0.4.0-sprint2` & `v0.5.0-d2-rc`):** `F-05` (`#64`), `F-06` (`#65`), `F-07` (`#66`), `F-09` (`#67`), `D2-I6` (`#68`) | Author (`F-05`, `F-07`, `PR #76`) / Reviewer (`F-06`, `F-09`, `PR #74/#77`) | Author (`F-06`, `F-09`, `v1.16` Evidence) / Reviewer (`F-05`, `F-07`, `PR #76`) | `accepted` |
| **Sprint 3 Governance (`D3-I1` `#82`):** `AGENTS.md` & Final Source Spec Scaffold | Reviewer & Merger (`PR #87`) | Author (`74b537c`) | `accepted` (`afdd2ff`, `#82` Closed) |
| **Sprint 3 `F-08` Analytics (`D3-I2` `#83`):** Backend API, Staff Analytics UI, TDD & E2E | Substantive Reviewer & Merger (`PR #89`) | Author (`36ed04b` → `96e7a91`) | `tested` *(Merged `PR #89` → `sprint3-staging` `d5df683`)* |
| **Sprint 3 `S3-HARDEN` (`D3-I3` `#86`):** Login Rate Limit, Multi-Hop Proxy Trust, Lockfiles & `--max-instances 1` | Author (`793ab58` → `a99d46a` → `8040b16`) | Substantive Reviewer & Merger | `tested` *(Merged `PR #90` → `sprint3-staging` `4b61f7f`)* |
| **Sprint 3 Hygiene (`D3-I4` `#80`):** Dynamic Footer Version Badge, `README.md` Overhaul & Part C Source Docs Freeze | Author (`f176c30` → `0a64210`) | Substantive Reviewer & Merger | `tested` *(PR pending → `sprint3-staging`)* |
| **Final Release, Persistence, Independent UAT (`D3-I5` `#84`) & Demo Video / PDF (`D3-I6` `#85`)** | Co-Lead / Release Merger / Joint Presenter | Co-Lead / Release Opener / Joint Presenter | `planned` |

### 4.2 AI-Use Declaration
ตลอดการพัฒนาและส่งมอบโปรเจกต์ PopQueue (Sprints 1–3) ทีมงานใช้เครื่องมือ AI เป็นผู้ช่วยทางวิศวกรรมอย่างโปร่งใสภายใต้การกำกับดูแลของสมาชิกทั้งสองคน:
1. **Antigravity AI Assistant (Google DeepMind):** ใช้ช่วยตรวจสอบ Ground Truth ใน Codebase, วางแผน Execution Plan, ร่างโครงเอกสาร Spec/Contract, และช่วยพัฒนา/ทวนสอบชุดทดสอบ TDD ภายใต้กฎ `AGENTS.md`
2. **Claude (Anthropic):** ใช้ช่วยตรวจสอบช่องว่างของแผนการดำเนินงาน, สัญญาฟีเจอร์ (AC/STS), และความสอดคล้องเทียบกับเกณฑ์ประเมิน Rubric ของรายวิชา
*นักศึกษาทั้งสองคน (`@apfirst13` และ `@Theerawat82`) เป็นผู้ตัดสินใจทางวิศวกรรม กำหนดนโยบายธุรกิจ ตรวจสอบและรีวิวโค้ด/เทสต์ทุกบรรทัด รันการทดสอบจริง และรับผิดชอบความถูกต้องของผลงานทั้งหมดด้วยตนเอง*

---

# Part C: Final Requirements and Verification Traceability (20 คะแนน)

## 1. เอกสารวิศวกรรมฉบับเต็มในภาคผนวก (Complete Source Engineering Documents in This PDF)
เอกสารฉบับสมบูรณ์ทั้งหมดที่สะท้อนพฤติกรรมจริงของเวอร์ชันที่ Release (`v1.0.0-final`) ถูกฝังไว้ในเล่มเดียวกันโดยตรง (ไม่มีการอ้างอิงลิงก์เอกสารแยก):
* **Complete Final SRS:** ดู [Appendix 1](#appendix-1-complete-final-software-requirements-specification-srs) (`[p. TBD]`)
* **Complete Final Feature Inventory & AC Register (`AC-01..AC-47`):** ดู [Appendix 2](#appendix-2-complete-feature-inventory--acceptance-criteria-register) (`[p. TBD]`)
* **Complete Final System-Level SDS (Stack, UI Routes, Role Matrix, Env Vars, DB Models, Cloud Arch):** ดู [Appendix 3](#appendix-3-complete-final-system-level-software-design-specification-sds) (`[p. TBD]`)
* **All Feature Contracts with AC & STS (`F-01..F-09` + `S3-HARDEN`):** ดู [Appendix 4](#appendix-4-all-feature-contracts-with-ac--sts-f-01f-09--s3-harden) (`[p. TBD]`)

---

## 2. ตารางสอบกลับความต้องการฉบับสมบูรณ์ (Final Requirement-to-Verification Traceability Matrix)

> **กฎความซื่อสัตย์ (Rubric §3.3):** ไม่ลบ Requirement เงียบๆ ไม่ซ่อนช่องว่าง และไม่ระบุผลที่ยังไม่ได้รันบนเวอร์ชันสุดท้ายว่าเป็น `PASS` — สถานะด้านล่างสะท้อนความจริง ณ `v1.3` Baseline และจะอัปเดตเป็นผลรันจริงบน `v1.0.0-final` (`S_final_main`) ก่อน Export PDF

| Requirement & Feature (Stable ID + Sprint) | AC or Measurable Target | Planned & Actual Verification (Test ID; File / Method) | Final Result & Version (`v1.3` Baseline → Final) |
| :--- | :--- | :--- | :--- |
| **`FR-01`** · `F-01` Auth Login *(S1, Lab 6)* | `AC-01..03`, `AC-05`: Bcrypt ≥10, 400 validation, 401 uniform error | `TEST-01..03`, `05`: `server/tests/api/auth.test.ts`, `unit/login-schema.test.ts` | `PASS` on `088dea7` *(pending `v1.0.0-final` re-run)* |
| **`FR-02`** · `F-01` Logout & `/me` *(S1)* | `AC-05`, `AC-06`: `tokenVersion++` revocation + `assignedSeries` | `TEST-05`, `06`: `server/tests/api/auth.test.ts` | `PASS` on `088dea7` *(pending `v1.0.0-final` re-run)* |
| **`FR-03`** · `F-02` Series Discovery *(S1)* | `AC-09`: Public listing with `isActive` & `waitingCount` | `TEST-09`: `server/tests/api/series.test.ts` | `PASS` on `088dea7` *(pending `v1.0.0-final` re-run)* |
| **`FR-04`** · `F-02` Safe Join Queue *(S1, Lab 7)* | `AC-10..13`, `AC-19`: Atomic daily numbering, `BR-02 v2`, `409 SERIES_CLOSED` | `TEST-10..13`, `19`: `server/tests/api/join.test.ts`, `e2e/join-queue.spec.ts` | `PASS` on `088dea7` *(pending `v1.0.0-final` re-run)* |
| **`FR-05`** · `F-04` My Active Tickets *(S1, Lab 7)* | `AC-34`, `AC-35`: Multi-series array + `waitingAhead` + `404 NO_ACTIVE_TICKET` | `TEST-34`, `35`: `server/tests/api/my-ticket.test.ts`, `client/src/tests/ticket.test.tsx` | `PASS` on `088dea7` *(pending `v1.0.0-final` re-run)* |
| **`FR-06`** · `F-04` Ticket Detail & History *(S1)* | `AC-36..38`: Completed timestamps + Ownership/Series `403` | `TEST-36..38`: `server/tests/api/ticket-detail.test.ts`, `ticket-security.test.ts` | `PASS` on `088dea7` *(pending `v1.0.0-final` re-run)* |
| **`FR-07`** · `F-03` Staff Queue View *(S1)* | `AC-21`: Assigned-series queue list (`activeServing`, `waitingQueue`) | `TEST-21`: `server/tests/api/staff-tickets.test.ts` | `PASS` on `088dea7` *(pending `v1.0.0-final` re-run)* |
| **`FR-08`** · `F-03` FIFO Call Next *(S1)* | `AC-22..25`: `FOR UPDATE SKIP LOCKED`, `404 EMPTY_QUEUE`, `409 STAFF_BUSY` | `TEST-22..25`: `server/tests/api/call-next.test.ts` | `PASS` on `088dea7` *(pending `v1.0.0-final` re-run)* |
| **`FR-09`** · `F-03` Verify & Start Unboxing *(S1)* | `AC-26`: Handler-only `CALLED → UNBOXING` + `startedAt` | `TEST-26`: `server/tests/api/staff-transition.test.ts` | `PASS` on `088dea7` *(pending `v1.0.0-final` re-run)* |
| **`FR-10`** · `F-03` Complete Unboxing *(S1)* | `AC-27`, `AC-33`: Handler-only `UNBOXING → COMPLETED` + full E2E | `TEST-27`, `33`: `staff-transition.test.ts`, `e2e/full-journey.spec.ts` | `PASS` on `088dea7` *(pending `v1.0.0-final` re-run)* |
| **`FR-11`** · `F-05` Queue Cancellation *(S2)* | `AC-41.1..41.11`: Cancel `WAITING`, atomic race guard, immediate re-join | `TEST-41A..41L`: `api/cancel.test.ts`, `concurrency/cancel-race.test.ts`, `ticket.test.tsx`, `e2e/cancel-rejoin.spec.ts` | `PASS` on `088dea7` *(pending `v1.0.0-final` re-run)* |
| **`FR-12`** · `F-06` 120s Server No-Show *(S2)* | `AC-42.1..42.3`, `AC-43.1..43.10`: `Δt >= 120s`, `serverNow` sync, release `STAFF_BUSY` | `TEST-42A..D`, `43A..K/U`: `api/no-show.test.ts`, `concurrency/no-show-race.test.ts`, `staff.test.tsx`, `ticket.test.tsx` | `PASS` on `088dea7` *(pending `v1.0.0-final` re-run)* |
| **`FR-13`** · `F-07` Public Queue Board *(S2)* | `AC-44.1..44.8`: Unauthenticated, Zero PII, UpNext max 5, 3s polling | `TEST-44A..44G`: `api/public-board.test.ts`, `board.test.tsx`, `e2e/public-board.spec.ts`, `e2e/responsive.spec.ts` | `PASS` on `088dea7` *(pending `v1.0.0-final` re-run)* |
| **`FR-14`** · `F-08` Daily Service Analytics *(S3 `#83`)* | `AC-45.1..45.4`: Daily KPI by `queueDate`, exact formulas, `401`/`403`/`400` | `TEST-45A..45E`: `server/tests/api/analytics.test.ts`, `client/src/tests/staff.test.tsx`, `e2e/analytics.spec.ts` | `PASS` on `96e7a91` *(pending `v1.0.0-final` re-run)* |
| **`FR-15`** · `F-09` Series Open/Close Toggle *(S3 `#67`)* | `AC-46.1..46.5`: `PATCH /status`, `409` on new joins, existing ticket continuity | `TEST-46A..46F`: `server/tests/api/series-toggle.test.ts`, `staff.test.tsx` | `PASS` on `088dea7` *(pending `v1.0.0-final` re-run)* |
| **`BR-01`** · `F-02`, `F-05` Monotonic Numbering *(S1–S2)* | `AC-10`, `17`, `18`, `41.3`: Daily reset `Asia/Bangkok`, never reused | `TEST-10`, `17`, `18`, `41B`: `concurrency/numbering.test.ts`, `unit/queue-date.test.ts`, `api/cancel.test.ts` | `PASS` on `088dea7` *(pending `v1.0.0-final` re-run)* |
| **`BR-02 v2`** · `F-02` 1 Active Ticket / Series *(S1, Lab 7)* | `AC-11`, `16`, `19`: Partial unique index `(userId, seriesId)` | `TEST-11`, `16`, `19`: `concurrency/duplicate.test.ts`, `api/join.test.ts`, `e2e/join-queue.spec.ts` | `PASS` on `088dea7` *(pending `v1.0.0-final` re-run)* |
| **`BR-03`** · `F-03`, `F-05`, `F-06` State Lifecycle *(S1–S2)* | `AC-22`, `26..28`, `41.5`, `43.10`: Strictly unidirectional transitions | `TEST-28/28U`, `41D/E`, `43D/U`: `unit/state-machine.test.ts`, `api/cancel.test.ts`, `api/no-show.test.ts` | `PASS` on `088dea7` *(pending `v1.0.0-final` re-run)* |
| **`BR-04`** · All Role Guards *(S1–S3)* | `AC-08`, `14`, `31`, `41.9`, `43.7`, `45.2`, `46.3`: `403 FORBIDDEN_ROLE` | `TEST-08U`, `14`, `31`, `41I`, `43G`, `45B`, `46F` | `PASS` on `96e7a91` *(pending `v1.0.0-final` re-run)* |
| **`BR-05`** · Staff Assigned Series Scope *(S1–S3)* | `AC-25`, `29`, `43.10`, `45.2`, `46.3`: `403 FORBIDDEN_SERIES` | `TEST-25`, `29`, `43K`, `45B`, `46C` | `PASS` on `96e7a91` *(pending `v1.0.0-final` re-run)* |
| **`BR-06`** · Single Active Staff Serving *(S1–S2)* | `AC-24`, `32`, `43.2`: `unique_active_staff_ticket` (`409 STAFF_BUSY`) | `TEST-24`, `32a/b`, `43B`: `call-next.test.ts`, `call-next-concurrency.test.ts`, `no-show.test.ts` | `PASS` on `088dea7` *(pending `v1.0.0-final` re-run)* |
| **`BR-07`** · Handler Exclusive Actions *(S1–S2)* | `AC-26`, `30`, `43.3`: `403 FORBIDDEN_NOT_HANDLER` | `TEST-26`, `30`, `43C`: `staff-transition.test.ts`, `no-show.test.ts` | `PASS` on `088dea7` *(pending `v1.0.0-final` re-run)* |
| **`BR-08`** · Server 120s No-Show Timeout *(S2)* | `AC-42.1..42.3`, `43.1`: `clock.now() - calledAt >= 120s` | `TEST-42A..D`, `43A`: `server/tests/api/no-show.test.ts` | `PASS` on `088dea7` *(pending `v1.0.0-final` re-run)* |
| **`BR-09`** · Closed Series Join Block *(S1, S3)* | `AC-12`, `46.2`: `409 SERIES_CLOSED` | `TEST-12`, `46B`: `api/join.test.ts`, `api/series-toggle.test.ts` | `PASS` on `088dea7` *(pending `v1.0.0-final` re-run)* |
| **`NFR-01`** · Password Hashing *(S1)* | `AC-07`: Bcrypt cost `>= 10` on all seeded users | `TEST-07`: `server/tests/security/password-hash.test.ts` | `PASS` on `088dea7` *(pending `v1.0.0-final` re-run)* |
| **`NFR-02`** · Backend Access & Zero PII *(S1–S3)* | `AC-04`, `14`, `31`, `37`, `44.2`, `45.2`: 401/403 non-leak + Zero PII `/board` | `TEST-04`, `37`, `44A`, `45B`: `security/unauthenticated.test.ts` (13 routes), `ticket-security.test.ts`, `public-board.test.ts`, `analytics.test.ts` | `PASS` on `96e7a91` *(pending `v1.0.0-final` re-run)* |
| **`NFR-03`** · 50 Concurrent Joins *(S1)* | `AC-15`: 50 simultaneous distinct joins → `1..50` contiguous, 0 dup | `TEST-15`: `server/tests/concurrency/numbering.test.ts` | `PASS` on `088dea7` *(pending `v1.0.0-final` re-run)* |
| **`NFR-04`** · 10 Duplicate Race Guard *(S1, Lab 7)* | `AC-16`: 10 same-series concurrent joins → 1 `201` + 9 `409` | `TEST-16`: `server/tests/concurrency/duplicate.test.ts` | `PASS` on `088dea7` *(pending `v1.0.0-final` re-run)* |
| **`NFR-05`** · Durable Persistence *(S1, Lab 5, S3)* | `AC-39`: Survives DB container restart & Cloud Run revision redeploy | `TEST-39`: `scripts/test-persistence.mjs` + Cloud SQL Pre/Post-deploy `ticketId` check | `PASS` on `088dea7` *(pending `v1.0.0-final` re-run)* |
| **`NFR-06`** · Responsive Layout *(S1–S3)* | `AC-20`, `44.7`: Zero overflow across `375×667`, `768×1024`, `1920×1080` | `TEST-20`, `44F`: `e2e/responsive.spec.ts` + UAT `UAT-09` | `PASS` on `088dea7` *(pending `v1.0.0-final` re-run)* |
| **`NFR-07`** · Login Rate Limit *(S3 `#86`)* | `AC-47.1..47.3`: Max 10 req / 15m per IP (`429` + `Retry-After`), multi-hop safe, `/health` & `/board` exempt | `TEST-47A..47D`, `TEST-ENV`: `server/tests/security/rate-limit.test.ts`, `server/tests/unit/env.test.ts`, `deploy/tests/test_deploy_stub.sh`, `test_release_stub.sh` + UAT `UAT-15` | `PASS` on `8040b16` *(pending `v1.0.0-final` re-run & Live `UAT-15`)* |

---

## 3. ตารางเปรียบเทียบผลวัดจริงของ NFR เทียบกับเป้าหมาย (Final NFR Measurements & Access Checks)

| NFR ID | เป้าหมายที่วัดผลได้ตาม SRS (Measurable Target) | วิธีตรวจสอบจริง (Actual Measurement / Check Method) | ผลลัพธ์บน `v1.0.0-final` | Verdict |
| :---: | :--- | :--- | :--- | :---: |
| **`NFR-01`** | Bcrypt hash cost `>= 10`, ไม่เก็บ plaintext | `server/tests/security/password-hash.test.ts` regex + `bcrypt.compare` ทุกบัญชี | `[TBD on v1.0.0-final]` | `[TBD]` |
| **`NFR-02`** | 100% Protected Routes คืน `401`/`403` โดยไม่ leak PII; `/board` Zero PII | `protected-routes.ts` (13 routes) × 6 malformed JWT vectors + `public-board.test.ts` string scan | `[TBD on v1.0.0-final]` | `[TBD]` |
| **`NFR-03`** | 50 Concurrent joins → เลข 1..50 ต่อเนื่อง 0 ซ้ำ 0 ข้าม | `server/tests/concurrency/numbering.test.ts` (`Promise.all(50)`) | `[TBD on v1.0.0-final]` | `[TBD]` |
| **`NFR-04`** | 10 Duplicate concurrent joins → 1 `201`, 9 `409`, `lastNumber = 1` | `server/tests/concurrency/duplicate.test.ts` (`Promise.all(10)`) | `[TBD on v1.0.0-final]` | `[TBD]` |
| **`NFR-05`** | ข้อมูลอยู่ครบหลัง DB Container Restart & Cloud Run Redeploy | `npm run test:persistence` (`3/3` + `CRY-004`) + Cloud SQL Pre/Post-deploy `GET /api/tickets/:id` | `[TBD on v1.0.0-final]` | `[TBD]` |
| **`NFR-06`** | Zero horizontal overflow (`scrollWidth <= clientWidth`) บน `375px`–`1920px` | `e2e/responsive.spec.ts` + Independent UAT `UAT-09` (`375×667` & `1920×1080`) | `[TBD on v1.0.0-final]` | `[TBD]` |
| **`NFR-07`** | Login `>10` req / 15 min ต่อ IP → `429` + `Retry-After`; `/health` & `/board` 20x `200` | `server/tests/security/rate-limit.test.ts` (`TEST-47A..47D`) + Live UAT `UAT-15` | `[TBD on v1.0.0-final]` | `[TBD]` |

---

## 4. การเปิดเผยอย่างตรงไปตรงมา (Honest Disclosure & Scope Changes)
* ทุก Requirement (`FR-01..15`, `BR-01..09`, `NFR-01..07`) ยังคงอยู่ครบ 100% ไม่มีการลบเงียบๆ
* การเปลี่ยนแปลงที่ได้รับอนุมัติ (`CHG-02` Lab 7 `BR-02 v2` โดย TA และ `DEC-01..DEC-07`) ถูกบันทึกชัดเจนพร้อมประวัติ
* ณ ฉบับ `v1.3` (`2026-12-11`), ทั้ง `FR-14` (`F-08` `#83`, `96e7a91` → Merged `PR #89` `sprint3-staging` `d5df683`), `NFR-07` (`S3-HARDEN` `#86`, `a99d46a` → `8040b16` → Merged `PR #90` `sprint3-staging` `4b61f7f`), และ `D3-I4` (`#80`, `f176c30` → `0a64210` — `291/291` passed = Server `232`, Client `46`, E2E `13`, `docker build` PASS, R4 `0` skips) พัฒนาและผ่าน Automated Regression เต็มชุดแล้ว โดยรอ Merge `#80` เข้า `sprint3-staging` และรัน Regression + Independent Live UAT (`UAT-01..15`) ซ้ำบน `v1.0.0-final`

---

# Part D: Final QA and Product Definition of Done (20 คะแนน)

## 1. ผล Build, Automated Regression & CI บน Commit สุดท้าย (`v1.0.0-final`)
> **กฎ Single-SHA:** ผลรันด้านล่างต้องมาจาก `git checkout main` ที่ Commit SHA สุดท้าย (`S_final_main` / Tag `v1.0.0-final`) เท่านั้น (ไม่ใช่ผลจาก `sprint3-staging` ก่อน Merge)

* **Assessed Release Commit SHA:** `[TBD — S_final_main]`
* **GitHub Actions CI (`test-and-docker`) Run ID:** `[TBD]`
* **Execution Summary Table (`PASS / FAIL / SKIPPED`):**
  * `npm run typecheck`: `[TBD]`
  * `npm run lint`: `[TBD]`
  * `npm run build`: `[TBD]`
  * Server Vitest (`npm test --workspace=server -- --reporter=verbose`): `[TBD — expected 232 passed, 0 failed, 0 skipped]`
  * Client Vitest (`npm test --workspace=client -- --reporter=verbose`): `[TBD — expected 46 passed, 0 failed, 0 skipped]`
  * Playwright E2E (`npm run test:e2e`): `[TBD — expected 13+ passed, 0 failed, 0 skipped]`
  * Local Persistence (`npm run test:persistence`): `[TBD — expected PASS 3/3 + CRY-004]`
  * R4 Test Integrity Audit (`git grep --no-index` positive control from `$env:TEMP` + `git grep` on `server/tests/ client/src/ e2e/`): `[TBD — expected 0 skipped/only/disabled across all files incl. App.test.tsx]`

---

## 2. ตัวอย่างโค้ด Automated Tests พร้อมผลรัน (Two Embedded Automated Test Excerpts)
1. **Excerpt #1 — Domain / Cross-Feature Rule (`F-08` Analytics `TEST-45A/45D` หรือ `F-06` No-Show Boundary `TEST-42B/43A`):** `[TBD — embed verbatim setup, assertions & passing Vitest output on v1.0.0-final]`
2. **Excerpt #2 — Access Restriction (`F-08` `TEST-45B` `401`/`403` หรือ `S3-HARDEN` `TEST-47D` Multi-Hop Anti-Spoofing):** `[TBD — embed verbatim setup, assertions & passing Vitest output on v1.0.0-final]`

---

## 3. บันทึกผลการทดสอบยอมรับอิสระและการทดสอบซ้ำ (Independent UAT & Re-Test Records)

### 3.1 Lab 6 Independent UAT Baseline (Team Omega-3 — `v0.2.0-lab5` `bf52c9b` + Retest `2aee62b`)
* **Independent Testers:** นางสาวแพรวา สภานนท์ (`@PhraewaS`), นางสาวณัฐวดี ภูเขม่า (`@guluJa`) — Team Omega-3
* **Baseline Results (`2026-11-19` – `2026-11-22`):** `UAT-01` through `UAT-09` = **9/9 PASS** on `bf52c9b`; Blind UAT defect `DEF-02` (`#47`) fixed (`72e1bb5`) and independently re-tested **PASS** on `2aee62b` (`2026-11-22`); Minor limitation `LIM-01` (refresh countdown reset) documented and later resolved in Sprint 2 `F-06` (`PR #72` + `5fbe683`).

### 3.2 Final Independent UAT & Re-Test Matrix on `v1.0.0-rc1` / `v1.0.0-final` (`UAT-01` – `UAT-15`)
| Case ID | Scope / Re-test Target | Independent Tester(s) | Tested SHA | Expected vs Observed Actual Result | Verdict |
| :---: | :--- | :---: | :---: | :--- | :---: |
| `UAT-01` | Health/Ready, Series Discovery, Login Role & Footer `v1.0.0-final` | `[TBD]` | `[TBD]` | `[TBD]` | `[TBD]` |
| `UAT-02` | Full Unboxing Lifecycle (`WAITING→CALLED→UNBOXING→COMPLETED`) + 3s Polling | `[TBD]` | `[TBD]` | `[TBD]` | `[TBD]` |
| `UAT-03` | FIFO Order & `waitingAhead` Auto-Decrement | `[TBD]` | `[TBD]` | `[TBD]` | `[TBD]` |
| `UAT-04-v2` | **Lab 7 Re-test (`BR-02 v2`):** Cross-series OK, Same-series `409`, Closed `SKP` `409` | `[TBD]` | `[TBD]` | `[TBD]` | `[TBD]` |
| `UAT-05` | Empty Queue `404`, `STAFF_BUSY` `409`, Invalid Transitions `400` | `[TBD]` | `[TBD]` | `[TBD]` | `[TBD]` |
| `UAT-06` | Invalid Login `401`, Role Boundaries `403`, Logout Revocation `401` | `[TBD]` | `[TBD]` | `[TBD]` | `[TBD]` |
| `UAT-07` | Ownership `403`, Series `403`, Handler Exclusive `403` (`staff_crybaby2`), `400`/`404` | `[TBD]` | `[TBD]` | `[TBD]` | `[TBD]` |
| `UAT-08` | Reload/Re-login Persistence & Completed History (`GET /api/tickets/:id`) | `[TBD]` | `[TBD]` | `[TBD]` | `[TBD]` |
| `UAT-09` | Responsive Layout (`375×667` Mobile & `1920×1080` Desktop/TV `/board`) | `[TBD]` | `[TBD]` | `[TBD]` | `[TBD]` |
| `UAT-10` | **Sprint 2 (`F-05`):** Cancel `WAITING` + Modal + Empty State + Monotonic Re-join | `[TBD]` | `[TBD]` | `[TBD]` | `[TBD]` |
| `UAT-11` | **Sprint 2 (`F-06` & `LIM-01` Re-test):** Refresh `/my-ticket` timer synced + `>=120s` No-Show | `[TBD]` | `[TBD]` | `[TBD]` | `[TBD]` |
| `UAT-12` | **Sprint 2 (`F-07`):** Public Board `/board` Unauthenticated + Zero PII + 3s Polling | `[TBD]` | `[TBD]` | `[TBD]` | `[TBD]` |
| `UAT-13` | **Sprint 3 (`F-09`):** Toggle `CRY` OFF (`409` new joins + existing ticket completes) & Toggle ON | `[TBD]` | `[TBD]` | `[TBD]` | `[TBD]` |
| `UAT-14` | **Sprint 3 (`F-08`):** Daily Analytics Delta Check + Bad Date `400` + Collector `403` | `[TBD]` | `[TBD]` | `[TBD]` | `[TBD]` |
| `UAT-15` | **Sprint 3 (`S3-HARDEN`, Run Last):** 11th Login → `429` + `Retry-After`; `/health` & `/board` `200` | `[TBD]` | `[TBD]` | `[TBD]` | `[TBD]` |

---

## 4. ทะเบียนข้อบกพร่องฉบับสมบูรณ์ (Final Defect Register)

| Finding ID | Source / Issue | Severity | Affected Behavior / Req | Resolution & Fix Version | Re-Test Version & Verdict | Blocker? |
| :---: | :--- | :---: | :--- | :--- | :--- | :---: |
| **`DEF-01`** | Lab 6 Prep (`#46`) | Major *(Prep)* | `FR-04` (`POST /api/tickets/join` validation) | Controlled exercise branch never merged to `main`; `#46` closed | `N/A` (never merged) | No |
| **`DEF-02`** | Lab 6 Blind UAT — Team Omega-3 (`#47`) | Major *(Release-Blocking)* | `FR-01`, `AC-03` (missing password → 500 instead of 400) | TDD fix `[RED] 47e2824` → `[GREEN] 72e1bb5` → `main` `2aee62b` (`v0.3.0-lab7`) | Omega-3 Live Retest **PASS** (`2aee62b`) + Final Regression `[TBD]` | No |
| **`LIM-01`** | Lab 6 Sign-off — Team Omega-3 (`#47`) | Minor | `FR-05`, `F-04` (`/my-ticket` countdown reset to `02:00` on refresh) | Fixed in `F-06` (`#65`, `PR #72` `59650a1` + `5fbe683` `serverNow` sync → `v0.5.0-d2-rc`) | `TEST-43J` PASS + Final UAT `UAT-11` `[TBD]` | No |
| **`LIM-02`** (`TD-04`) | D2 Audit (`#80` / `D3-I4`) | Minor | UI Footer hardcoded `PopQueue v0.2.0-lab5` in `Layout.tsx:106` | Fixed in `D3-I4` (`#80`, `f176c30` → `0a64210`): dynamic `VITE_APP_VERSION` (`v1.0.0-final`) in `Layout.tsx`, `Dockerfile`, `deploy.yml`, `client/.env.example` | `App.test.tsx` (`46/46`) + `docker build` PASS + Final UAT `[TBD]` | No |
| *(Final UAT)* | *(Any findings from `UAT-01..15`)* | `[TBD]` | `[TBD]` | `[TBD — none if all PASS]` | `[TBD]` | No |

---

## 5. หลักฐานการ Deploy บน GCP, Durable Data และคู่มือติดตั้งซ้ำ
* **Delivery Pipeline:** `.github/workflows/deploy.yml` (WIF Keyless OIDC → CI `test-and-docker` → Docker Multi-Stage Build → `popqueue-migrate` → Cloud Run `popqueue` `--max-instances 1` → `deploy/smoke_test.py`)
* **Final Deployment Evidence (`v1.0.0-final`):** `[TBD — Deploy Run ID, Image Digest @sha256, Migrate Job ID, Cloud Run Revision, Smoke Output]`
* **Durable Data Proof (Both Cloud SQL & Local):**
  1. **Cloud SQL Across Production Redeploy:** Pre-deploy synthetic `ticketId` (`[TBD]`) created on `popqueue-00009-9s8` and retrieved intact via `GET /api/tickets/:id` AFTER deploying `v1.0.0-final` revision (`[TBD]`).
  2. **Local Docker Restart:** `npm run test:persistence` (`docker compose restart db` → `3/3` tickets + next ticket `CRY-004` PASS).
* **Reproducible Setup & Current `README.md`:** ดู [Appendix 6](#appendix-6-reproducible-setup-cloud-run-operations--safe-test-accounts) และไฟล์ `README.md` (อัปเดตใน `D3-I4` `#80`)

---

## 6. การทบทวน Product Definition of Done (DoD) และหนี้ทางเทคนิค (Technical Debt & Known Limitations)

### 6.1 Product Definition of Done (DoD) Review Against Evidence
| มิติ DoD (Rubric §3.4) | เกณฑ์การตรวจรับ | หลักฐานอ้างอิงบน `v1.0.0-final` | สถานะ |
| :--- | :--- | :--- | :---: |
| **1. Required Behavior** | ครบ `F-01..F-09` + `S3-HARDEN`, Business Rules & Backend Auth/Role/Ownership | Part A Completion Table + Demos 1–7 + Role Matrix | `[TBD]` |
| **2. Automated Tests** | Full Regression (`typecheck`, `lint`, `build`, Server/Client/E2E/Persistence), `0` failed, `0` skipped (R4) | Part D §1–§2 + Appendix 5 Logs | `[TBD]` |
| **3. Review & Integration** | ทุก PR มี Substantive Peer Review + CI `test-and-docker` เขียว + Staging → Release PR → `main` | Part B §1–§2 (2 PR Chains + Ruleset enforcement) | `[TBD]` |
| **4. Independent Acceptance** | Independent UAT & Re-tests (`UAT-01..15`) โดยผู้ทดสอบอิสระนอกทีม (ไม่ใช้ self-check) | Part D §3 (Lab 6 Baseline + Final UAT Table) | `[TBD]` |
| **5. Deployment & Durable Data** | Deploy `v1.0.0-final` ผ่าน Pipeline บน GCP + `/health`/`/ready` + Durable Data ข้าม Restart/Redeploy | Part D §5 + Cloud SQL Pre/Post-deploy `ticketId` | `[TBD]` |
| **6. Documents** | Final SRS, Feature Inventory, System SDS, All Contracts `F-01..09`+`S3-HARDEN`, Traceability, `README.md` | Part C + Appendices 1–4 & 6 + `README.md` | `[TBD]` |
| **7. Configuration & Security** | Zero secrets ใน Git/PDF, `.env.example` ครบ, Safe Synthetic Accounts via Private LEB2 Handoff | Appendix 6 + Secret Scan Audit | `[TBD]` |

### 6.2 Known Limitations & Technical Debt Register
> **นิยามตามเกณฑ์ (§3.4):** *Technical Debt คือการประนีประนอมเชิงออกแบบหรือโค้ดที่ทำให้งานในอนาคตยากขึ้น — ไม่ใช่ป้ายชื่อแทนฟีเจอร์บังคับที่ยังทำไม่เสร็จ*

| ID | ประเภท | รายละเอียด (Description) | ผลกระทบ (Impact) | แนวทางจัดการต่อ (Sensible Next Action) |
| :---: | :---: | :--- | :--- | :--- |
| **`G-07`** | Known Limitation | ไม่มีสคริปต์ Auto-Cancel ตั๋วค้างข้ามคืน (`A-07`); `call-next` และ `/board` เรียงตาม `queueDate ASC, queueNumber ASC` จึงแสดงตั๋วค้างวันก่อนขึ้นก่อน | หากพนักงานลืมเคลียร์คิวก่อนปิดร้าน ตั๋ววันก่อนจะค้างในคิววันถัดไป | พนักงานเคลียร์คิวผ่าน `Complete`/`No-Show` ก่อนปิดร้าน; หากขยายสู่ร้านเปิด 24 ชม. เพิ่ม Cloud Scheduler Job ปิดคิวค้างตอนเที่ยงคืน |
| **`TD-01`** | Technical Debt | `GET /api/tickets/my-ticket` ยังส่ง alias `data.ticket` (singular) คู่กับ `data.tickets` (array) | เพิ่มขนาด payload เล็กน้อยและต้องดูแล 2 ฟิลด์ใน DTO | ถอด `data.ticket` เมื่อปรับ legacy test mocks และไคลเอนต์ทั้งหมดมาอ่าน `data.tickets` อย่างเดียว |
| **`TD-02`** | Technical Debt | `MyTicketPage.tsx` คง fallback `res.data?.tickets ?? (res.data?.ticket ? [res.data.ticket] : [])` | โค้ดอ่าน response ซับซ้อนขึ้นเล็กน้อยเพื่อรักษา backward compatibility ของ Sprint 1 component mocks | อัปเดต mock ใน `auth.test.tsx`/`series.test.tsx`/`ticket.test.tsx` แล้วลบ fallback ออก |
| **`TD-03`** | Technical Debt | `SeriesPage.tsx` ไม่ได้แสดง Badge บนการ์ดซีรีส์ว่าลูกค้าถือตั๋วซีรีส์นั้นอยู่แล้ว (อาศัย Backend `409 DUPLICATE_ACTIVE_QUEUE` แจ้งเตือนเมื่อกดซ้ำ) | UX แสดงผลหลังคลิกแทนการเตือนล่วงหน้า (ไม่กระทบความปลอดภัยหรือความถูกต้องของข้อมูล) | ดึง `GET /api/tickets/my-ticket` มาไฮไลต์ปุ่ม `"มีบัตรคิวแล้ว"` บน `/series` ในเวอร์ชันถัดไป |
| **`TD-04`** | Technical Debt *(Closed in `#80`)* | Hardcoded footer `PopQueue v0.2.0-lab5` ใน `Layout.tsx:106` | ป้ายเวอร์ชันไม่ขยับตาม Release Tag | **Closed (`D3-I4` `#80`, `0a64210`):** แทนที่ด้วย `VITE_APP_VERSION` (default `v1.0.0-final`) ผ่าน `Dockerfile` `ARG APP_VERSION` และ `deploy.yml` |
| **`TD-05`** | Technical Debt / Limitation | `express-rate-limit` ใช้ In-Memory Store และคุม Cloud Run `--max-instances 1` (`DEC-07`) + ผู้ใช้หลัง NAT/Wi-Fi เดียวกันแชร์โควตา IP | จำกัดการ Horizontal Auto-Scaling เกิน 1 instance และอาจกระทบร้านที่ใช้ NAT สาธารณะร่วมกัน | ย้าย store ไปใช้ Redis / GCP Memorystore และพิจารณา key-by-IP+username หรือ `skipSuccessfulRequests` เมื่อขยายสเกลระดับ Production เต็มรูปแบบ |

---

# Part E: Demonstration Video (10 คะแนน)

## 1. ข้อมูลวิดีโอสาธิต (Video Access Metadata)
* **Video Title:** `[TBD — PopQueue Final Product Demonstration (v1.0.0-final) — BFteam]`
* **YouTube Link (Unlisted — Anyone with the link can view):** `[TBD — verified playable in Incognito]`
* **Assessed Release & Deployed Version:** `v1.0.0-final` (`[TBD — S_final_main]`) on `https://popqueue-5now4hkvsa-as.a.run.app`
* **Duration:** `[TBD — <= 4:00 minutes]`
* **Presenters:** Both `@Theerawat82` and `@apfirst13` presenting together live in person on the deployed Cloud Run product (no student IDs displayed in video).

## 2. สารบัญเวลา (Timestamp Index)
| Timestamp | Segment | เนื้อหาที่สาธิตบนระบบจริง (`v1.0.0-final`) |
| :---: | :--- | :--- |
| `0:00 – 0:20` | **Introduction** | แนะนำทีม BFteam, Theme 9 PopQueue, Live URL, Footer `v1.0.0-final` + `/api/health` |
| `0:20 – 1:25` | **Core 3-Sprint Journey & Persistence** | `collector1` Join `CRY` + `LAB` (`BR-02 v2`) → `/board` Zero PII → `staff_crybaby` Call/Start/Complete → `GET /api/tickets/:id` Cloud SQL persistence |
| `1:25 – 2:30` | **Business Rules (`F-05`, `F-06`, `F-09`)** | `CRY` Cancel → Re-join (`BR-01`) → Close `CRY` + `/board` closed badge + complete existing ticket → `LAB` pre-staged `>120s` Mark No-Show |
| `2:30 – 3:25` | **Analytics (`F-08`) & Rejections (`409`/`403`)** | `staff_labubu` Analytics Tab (`noShowRate > 0`, daily `queueDate` totals) → stale `/series` join on closed `CRY` (`409 SERIES_CLOSED`) + Collector → `/api/staff/analytics` (`403 FORBIDDEN_ROLE`) |
| `3:25 – 3:45` | **Closing** | สรุปความสมบูรณ์ 3 Sprints, QA/UAT summary และ Known Limitations (`G-07`, `TD-05`) |

---

# Appendix 1: Complete Final Software Requirements Specification (SRS)

## 1.1 Operational Context & Actors
PopQueue เป็นระบบบริหารจัดการคิวเสมือนหน้าร้าน (On-site Virtual Waiting Queue) วันเดียวกัน สำหรับสถานีแกะกล่องสุ่ม Art Toy (Theme 9) ผู้ใช้งานแบ่งออกเป็น 3 บทบาท:
1. **`COLLECTOR` (นักสะสม/ลูกค้า):** ดูรายการซีรีส์, รับบัตรคิว (สูงสุด 1 ใบต่อซีรีส์), ดูตั๋ว Active ตนเอง, กดยกเลิกคิว `WAITING` ของตนเอง (`F-05`), ดูรายละเอียด/ประวัติตั๋วตนเอง
2. **`BOX_MASTER` (พนักงานประจำสถานี):** ดูคิวเฉพาะซีรีส์ที่รับผิดชอบ, Call Next (FIFO), Verify & Start Unboxing, Complete, ตัดสิทธิ์ No-Show `>=120s` (`F-06`), เปิด-ปิดซีรีส์ (`F-09`), ดูสถิติบริการประจำวัน (`F-08`)
3. **`Public Viewer` (ผู้ชมบอร์ดหน้าร้าน):** ดูจอแสดงผลคิวสาธารณะหน้าร้าน (`/board`, `F-07`) โดยไม่ต้องเข้าสู่ระบบ

## 1.2 Domain Assumptions (`A-01` – `A-07`)
* **`A-01` (Timezone & Daily Reset):** `queueDate` คำนวณตามเวลาไทย `Asia/Bangkok (UTC+7)` เลขคิวเริ่มที่ 1 ใหม่ทุกเที่ยงคืนเวลาไทย ควบคุมด้วย Application Clock Injection (`Clock` / `FakeClock`)
* **`A-02` (Payment-First Operational Flow):** ลูกค้าชำระเงินซื้อกล่องสุ่มที่แคชเชียร์หลักเรียบร้อยแล้วจึงมารับบัตรคิวแกะกล่อง กรณี `NO_SHOW` คือการเสียสิทธิ์คิวบริการรอบนั้น (สิทธิ์ในสินค้ายังอยู่และรับคิวใหม่ต่อท้ายแถวได้ตาม `DEC-02`)
* **`A-03` (Counter Verification & Box Policy):** การกด `Verify & Start Unboxing` คือการยืนยันการปรากฏตัวจริงหน้าเคาน์เตอร์โดยดู `displayNumber` และ `userFullName` บนจอมือถือลูกค้า นโยบายหน้าร้านคือ **1 ตั๋ว = แกะ 1 กล่อง / 1 รอบบริการต่อซีรีส์**
* **`A-04` (Seeded Accounts & Series):** ใช้บัญชี Seed 9 บัญชี (`collector1..6`, `staff_crybaby`, `staff_crybaby2`, `staff_labubu`) และซีรีส์ 3 รายการ (`CRY`, `LAB`, `SKP`) ไม่มีการสมัครสมาชิกเองหรือ Admin CRUD UI
* **`A-05` (Short Polling):** การอัปเดตสถานะบน UI ทั้งหมดใช้ Short Polling ทุก 3 วินาที (ไม่ใช้ WebSocket/SSE)
* **`A-06` (Stateless JWT & Token Revocation):** ยืนยันตัวตนด้วย Stateless JWT (`HS256`, 8 ชั่วโมง) เก็บใน `localStorage` และเพิกถอนข้ามอุปกรณ์ทันทีผ่าน `User.tokenVersion`
* **`A-07` (Single-Day Store Operation):** ร้านเปิดเป็นรอบรายวัน ไม่มีสคริปต์ Auto-Cancel ข้ามคืน (กรณีหลงค้างบันทึกเป็น Known Limitation `G-07`)

## 1.3 Explicit Exclusions
* ไม่มีระบบจองคิวล่วงหน้าข้ามวัน (Same-day virtual queue เท่านั้น)
* ไม่มีระบบชำระเงิน / Payment Gateway / การตรวจใบเสร็จดิจิทัล
* ไม่มีการส่ง SMS, LINE, Push Notification หรือ WebSocket/SSE (ใช้ 3s Short Polling)
* ไม่มี Auto No-Show หรือ Auto-Cancel Cron อัตโนมัติ (ใช้ Manual Trigger) และไม่มีระบบสมัครสมาชิกเอง/รีเซ็ตรหัสผ่าน

## 1.4 Functional Requirements (`FR-01` – `FR-15`)
* **`FR-01`:** ยืนยันตัวตนด้วย Username/Password (Bcrypt `>= 10`) และออก Stateless JWT พร้อม `tokenVersion`
* **`FR-02`:** เพิกถอน Token ทันทีเมื่อ Logout ผ่านการเพิ่มค่า `tokenVersion` และคืนข้อมูลตัวตน/`assignedSeries` ผ่าน `/api/auth/me`
* **`FR-03`:** แสดงรายการซีรีส์, สถานะเปิด-ปิด และจำนวนคิวรอปัจจุบันแบบสาธารณะ
* **`FR-04`:** Collector กดรับบัตรคิวในซีรีส์ที่เปิดอยู่ ได้รับเลขคิวต่อเนื่องรายวัน เริ่มต้นที่ 1
* **`FR-05`:** Collector ดูตั๋ว Active ตนเอง รองรับการถือคิวข้ามซีรีส์พร้อมกัน (Multi-Ticket Array + `waitingAhead` แยกซีรีส์)
* **`FR-06`:** ดูรายละเอียดและประวัติ timestamps ของตั๋วตาม ID พร้อมบังคับ Ownership/Series Guard
* **`FR-07`:** Box Master ดูรายการคิวเฉพาะซีรีส์ที่ได้รับมอบหมาย (`activeServing`, `waitingQueue`, `isActive`)
* **`FR-08`:** Box Master กดเรียกคิวถัดไปตามลำดับ FIFO ด้วย Row Lock `LIMIT 1 FOR UPDATE SKIP LOCKED`
* **`FR-09`:** Box Master ยืนยันตัวตนลูกค้าหน้าเคาน์เตอร์และเริ่มแกะกล่อง (`CALLED → UNBOXING`)
* **`FR-10`:** Box Master ปิดจบการให้บริการเมื่อแกะกล่องเสร็จสิ้น (`UNBOXING → COMPLETED`)
* **`FR-11` (`F-05`):** Collector กดยกเลิกตั๋ว `WAITING` ของตนเองได้ทันที ปลดล็อกโควตาให้จองใหม่ได้
* **`FR-12` (`F-06`):** Box Master ตัดสิทธิ์ลูกค้าที่ไม่มาแสดงตัวภายใน 120 วินาที (Server-enforced + `serverNow` sync) ปลดล็อกพ้นจาก `STAFF_BUSY`
* **`FR-13` (`F-07`):** จอบอร์ดสาธารณะหน้าร้าน (`/board`) แสดง Now Serving, Up Next (Max 5) และ Waiting Count แบบ Zero PII
* **`FR-14` (`F-08`):** Box Master ดูสถิติบริการประจำวัน (จำนวนคิวแยกสถานะ, เวลารอเฉลี่ย, เวลาบริการเฉลี่ย, อัตรา No-Show) แยกตาม `queueDate` เฉพาะซีรีส์ที่ดูแล
* **`FR-15` (`F-09`):** Box Master สลับสถานะเปิด-ปิดซีรีส์ที่ดูแล ตั๋วค้างเดิมยังคงให้บริการต่อได้จนจบ

## 1.5 Business Rules (`BR-01` – `BR-09`)
* **`BR-01`:** ออกเลขคิวต่อเนื่องรายวัน แยกตัวนับตาม `(seriesId, queueDate)` เวลาไทย ไม่ลดตัวนับและไม่นำเลขเดิมกลับมาใช้ซ้ำ
* **`BR-02 v2`:** ลูกค้า 1 คนถือตั๋ว Active (`WAITING`/`CALLED`/`UNBOXING`) ได้สูงสุด 1 ใบต่อซีรีส์ แต่ถือข้ามซีรีส์พร้อมกันได้ บังคับด้วย Partial Unique Index `unique_active_ticket_user_series` (Migration `0003`)
* **`BR-03`:** วงจรสถานะตั๋วคิวเป็นทิศทางเดียวไม่ย้อนกลับ (`WAITING → CALLED → UNBOXING → COMPLETED`, `WAITING → CANCELLED`, `CALLED → NO_SHOW`)
* **`BR-04`:** Role-based access control ฝั่ง Backend (`403 FORBIDDEN_ROLE`)
* **`BR-05`:** Box Master ดำเนินการได้เฉพาะซีรีส์ที่ตนได้รับมอบหมาย (`403 FORBIDDEN_SERIES`)
* **`BR-06`:** Box Master 1 คนถือตั๋ว `CALLED` หรือ `UNBOXING` ได้สูงสุด 1 ใบพร้อมกัน บังคับด้วย `unique_active_staff_ticket` (`409 STAFF_BUSY`)
* **`BR-07`:** การเปลี่ยนสถานะ `UNBOXING`, `COMPLETED`, `NO_SHOW` ทำได้เฉพาะ Box Master ผู้กด Call ตั๋วใบนั้น (`403 FORBIDDEN_NOT_HANDLER`)
* **`BR-08`:** การตัดสิทธิ์ No-Show ต้องผ่านเงื่อนไข `clock.now() - ticket.calledAt >= 120s` ที่ Server เท่านั้น (`400 NO_SHOW_WINDOW_NOT_EXPIRED`)
* **`BR-09`:** ซีรีส์ที่ปิด (`isActive = false`) ปฏิเสธคำขอรับบัตรคิวใหม่ด้วย `409 SERIES_CLOSED`

## 1.6 Non-Functional Requirements (`NFR-01` – `NFR-07`)
* **`NFR-01`:** รหัสผ่านแฮชด้วย Bcrypt cost `>= 10`
* **`NFR-02`:** ทุก Protected Endpoint ปฏิเสธคำขอไม่ยืนยันตัวตน (`401`) และ Role/Scope/Ownership ผิด (`403`) โดยไม่ leak ข้อมูล และ Public Board ปลอด PII 100%
* **`NFR-03`:** รองรับ 50 คำขอ Join พร้อมกันโดยได้เลขคิว `1..50` ต่อเนื่องไม่ซ้ำไม่ข้าม
* **`NFR-04`:** รองรับ 10 คำขอจองซ้ำพร้อมกันในซีรีส์เดิม สำเร็จ 1 คำขอ อีก 9 คำขอถูกปฏิเสธด้วย `409 DUPLICATE_ACTIVE_QUEUE`
* **`NFR-05`:** ข้อมูลตั๋วไม่สูญหายหลัง Database Container Restart หรือ Cloud Run Redeployment
* **`NFR-06`:** Web UI และ Public Board รองรับ Responsive `375×667` ถึง `1920×1080` โดยไม่มี horizontal overflow
* **`NFR-07`:** จำกัดคำขอ `POST /api/auth/login` ไม่เกิน 10 ครั้งต่อ 15 นาทีต่อ IP (`429 RATE_LIMIT_EXCEEDED` + `Retry-After`) โดยไม่จำกัด `/api/health` และ `/api/public/queue-board`

## 1.7 Formal Engineering Decision Log (`DEC-01` – `DEC-07`)
* **`DEC-01`:** Cancel vs Call-Next Race Loser — Cancel ชนะ → Staff ได้ `404 EMPTY_QUEUE`; Call-Next ชนะ → Collector ได้ `400 INVALID_STATE_TRANSITION`
* **`DEC-02`:** Re-join หลัง No-Show — อนุญาตให้ Join ซีรีส์เดิมต่อท้ายแถวได้ทันที (`Approved by Team`)
* **`DEC-03`:** Start-Unboxing หลัง >120s — หากยังไม่กด No-Show พนักงานยังกด Start-Unboxing ได้ตามปกติ
* **`DEC-04`:** ซีรีส์ปิดบน `/board` — แสดงพร้อมป้าย `"ปิดรับคิวใหม่"` หากยังมีตั๋วค้าง; ซ่อนจากบอร์ดหากไม่มีตั๋วค้างเลย
* **`DEC-05`:** Now Serving บน `/board` — รวมทั้ง `CALLED` และ `UNBOXING` เรียงตาม `calledAt ASC`
* **`DEC-06`:** Reorder Sprint 3 Progress — พัฒนา `F-09` ใน D2 และปิด `F-08` + `S3-HARDEN` ใน D3
* **`DEC-07`:** Cloud Run `--max-instances 1` — คุม Production Cloud Run ไว้ที่ 1 instance เพื่อให้ In-Memory Login Rate Limiter ทำงาน deterministic 100% (บันทึก Redis migration เป็น `TD-05`)

---

# Appendix 2: Complete Feature Inventory & Acceptance Criteria Register

## 2.1 Feature Inventory
*(สอดคล้อง 1:1 กับตาราง Part A §1: ครอบคลุมครบ `F-01`..`F-09` และ `S3-HARDEN`)*

## 2.2 Complete Acceptance Criteria Register (`AC-01` – `AC-47`, 83 Active ACs + `AC-40` Reserved = 84 Rows)

| AC ID | Feature / Summary | Baseline Status (`v0.5.0-d2-rc`) | Final `v1.0.0-final` Status |
| :---: | :--- | :---: | :---: |
| **AC-01..AC-08** | `F-01` Auth Login, Validation, 401 Protection, Logout Revocation, `/me`, Bcrypt ≥10, Role Guard | `accepted` (`088dea7`) | `[TBD on v1.0.0-final]` |
| **AC-09..AC-20** | `F-02` Series Discovery, Atomic FIFO Join, `BR-02 v2`, Closed Series `409`, 50 Concurrent, 10 Race, Midnight Reset, Monotonic, E2E, 375px Responsive | `accepted` (`088dea7`) | `[TBD on v1.0.0-final]` |
| **AC-21..AC-33** | `F-03` Staff Queue View, FIFO Call Next, Empty `404`, Busy `409`, Series `403`, Start/Complete, State Machine `400`, Handler `403`, Role `403`, Concurrency `SKIP LOCKED`, Full E2E | `accepted` (`088dea7`) | `[TBD on v1.0.0-final]` |
| **AC-34..AC-39** | `F-04` Multi-Ticket Array, `404 NO_ACTIVE_TICKET`, History Retrieval, Ownership `403`, Staff Scope `403`, Restart/Cloud Persistence | `accepted` (`088dea7`) | `[TBD on v1.0.0-final]` |
| **AC-40** | *(Intentionally Reserved — `EV-A08`)* | `N/A` | `N/A` |
| **AC-41.1..AC-41.11** | `F-05` Valid Cancel, Re-join, Monotonic Counter, Ownership `403`, Non-Waiting `400`, Call-Next Exclusion, Multi-Ticket Independence, Cancel Race, Auth/Role, Modal/Empty UI, 404/Double-Submit | `accepted` (`088dea7`) | `[TBD on v1.0.0-final]` |
| **AC-42.1..AC-42.3** | `F-06` Premature No-Show `<120s`, 119s/120s/121s Boundary, `serverNow` ISO Sync | `accepted` (`088dea7`) | `[TBD on v1.0.0-final]` |
| **AC-43.1..AC-43.10** | `F-06` No-Show Transition, Exit `STAFF_BUSY`, Handler `403`, Waiting Null-Guard `400`, No-Show Race, Re-join, Auth/Role, Staff Countdown UI, Collector `/my-ticket` Sync (`LIM-01` fix), Cross-Series `403`/`DEC-03`/Unit | `accepted` (`088dea7`) | `[TBD on v1.0.0-final]` |
| **AC-44.1..AC-44.8** | `F-07` Public Access `200`, Zero PII, UpNext Max 5 (5/6/8), Integer Sorting, Closed Series Badge, Inactive Status Excluded, Responsive `1920/768/375`, 3s Polling/Degraded Banner/`DEC-04` | `accepted` (`088dea7`) | `[TBD on v1.0.0-final]` |
| **AC-45.1** | `F-08` Accurate Daily Aggregation partitioned strictly by `queueDate` | `tested` (`96e7a91` — `TEST-45A`, `45D`) | `[TBD on v1.0.0-final]` |
| **AC-45.2** | `F-08` Auth `401`, Collector `403 FORBIDDEN_ROLE`, Unassigned `seriesId` `403 FORBIDDEN_SERIES` | `tested` (`96e7a91` — `TEST-45B`, `TEST-04`) | `[TBD on v1.0.0-final]` |
| **AC-45.3** | `F-08` Mathematical Precision (`avgWaitTimeSeconds`, `avgServiceTimeSeconds`, `noShowRate`; zero-div → `0`) | `tested` (`96e7a91` — `TEST-45A`, `45C`, `45D`) | `[TBD on v1.0.0-final]` |
| **AC-45.4** | `F-08` Date & UUID Format Validation Rejection (`400 VALIDATION_ERROR`) | `tested` (`96e7a91` — `TEST-45E`) | `[TBD on v1.0.0-final]` |
| **AC-46.1..AC-46.5** | `F-09` Authorized Toggle `200`, Closed Join `409`, Auth/Role/Validation/404/Series `403`, Existing Ticket Continuity, Idempotency & Re-open | `accepted` (`088dea7`) | `[TBD on v1.0.0-final]` |
| **AC-47.1** | `S3-HARDEN` 11th Login from same IP → `429 RATE_LIMIT_EXCEEDED` (exact message) + `Retry-After` + resets after window | `tested` (`8040b16` — `TEST-47A`, `TEST-47B`, `TEST-ENV`) | `[TBD on v1.0.0-final]` |
| **AC-47.2** | `S3-HARDEN` Multi-Hop `X-Forwarded-For` Anti-Spoofing & IP Isolation under `trust proxy = 1` | `tested` (`8040b16` — `TEST-47D`) | `[TBD on v1.0.0-final]` |
| **AC-47.3** | `S3-HARDEN` `/api/health`, `/api/v1/health`, `/api/ready`, `/api/public/queue-board` Exempt from Login Rate Limiter | `tested` (`8040b16` — `TEST-47C`) | `[TBD on v1.0.0-final]` |

---

# Appendix 3: Complete Final System-Level Software Design Specification (SDS)

## 3.1 Technology Stack & Architecture
* **Frontend:** React 18 + Vite + TypeScript + Native CSS Variables (Responsive `375px`–`1920×1080`, 3s Short Polling, Offset-based `serverNow` Clock Sync)
* **Backend:** Node.js 24 (`node:24-alpine`) + Express + TypeScript (Layered Route → Controller → Service → Prisma, Zod Validation, `Clock`/`FakeClock` Injection, `express-rate-limit` on `/api/auth/login`)
* **Database & ORM:** PostgreSQL 16 + Prisma ORM (Partial Unique Indexes, Raw SQL Atomic Monotonic Counter, `FOR UPDATE SKIP LOCKED` Row Locking)
* **Cloud Infrastructure:** Google Cloud Run (`popqueue`, `--max-instances 1`, `--min-instances 0`, Port `3000`) + Google Cloud SQL (`popqueue-pg`, PostgreSQL 16) + Cloud Run Job (`popqueue-migrate`) + GCP Secret Manager + GitHub Actions Keyless OIDC WIF CI/CD

## 3.2 System Envelope Conventions & System-Wide Constants
* **Success Envelope (200/201):** `{ "data": { ... } }`
* **Error Envelope (4xx/5xx):** `{ "error": { "code": "STRING_ERROR_CODE", "message": "...", "statusCode": 400, "details": {} } }`
* **Constants:** `UP_NEXT_LIMIT = 5`, `NO_SHOW_SECONDS = 120`, `RATE_LIMIT_WINDOW_MS = 900000`, `RATE_LIMIT_MAX = 10`, `TRUST_PROXY_HOPS = 1`

## 3.3 UI Route Map
| Route | Component / File | Role | Key Behavior |
| :--- | :--- | :---: | :--- |
| `/login` | `client/src/pages/LoginPage.tsx` | Public | Login (`username`/`password`) → role-based redirect |
| `/series` | `client/src/pages/SeriesPage.tsx` | `COLLECTOR` | Series catalog, `waitingCount`, Join Queue (closed button disabled + backend `409`) |
| `/my-ticket` | `client/src/pages/MyTicketPage.tsx` | `COLLECTOR` | Multi-series active cards, 3s polling, `serverNow` countdown (`F-06`), Cancel modal & clean empty state (`F-05`) |
| `/staff/counter` | `client/src/pages/StaffCounterPage.tsx` | `BOX_MASTER` | Assigned-series Counter tab (Call/Start/Complete/120s No-Show/Series Toggle `F-09`) + **Daily Analytics Tab (`F-08`)** |
| `/board` | `client/src/pages/BoardPage.tsx` | Public | Kiosk-style Public Queue Board (Now Serving, Up Next max 5, 3s polling, Error banner, Closed badge `F-07`) |
| `/forbidden` | `client/src/pages/ForbiddenPage.tsx` | All | 403 unauthorized route screen |

## 3.4 Complete Role & Permission Matrix (All 19 Endpoints)
| Method & Path | Auth Middleware | Allowed Role | Ownership / Scope / Guard | Rejection Codes |
| :--- | :---: | :---: | :--- | :--- |
| `GET /api/health`, `/api/v1/health` | None | Public | Rate-limit exempt | None |
| `GET /api/ready` | None | Public | DB ping `SELECT 1`; rate-limit exempt | `503` |
| `POST /api/auth/login` | Login Rate Limiter | Public | Bcrypt verification + 10 req / 15m / IP (`S3-HARDEN`) | `400`, `401`, `429 RATE_LIMIT_EXCEEDED` |
| `POST /api/auth/logout` | `authenticateToken` | All | `tokenVersion++` | `401` |
| `GET /api/auth/me` | `authenticateToken` | All | Self profile + `assignedSeries` | `401` |
| `GET /api/series` | None | Public | Active/inactive series + `waitingCount` | None |
| `GET /api/public/queue-board` *(F-07)* | None | Public | Prisma `select` Zero PII; rate-limit exempt | None |
| `POST /api/tickets/join` | `authenticateToken` | `COLLECTOR` | Active series + `BR-02 v2` 1/series | `400`, `401`, `403`, `404`, `409` |
| `GET /api/tickets/my-ticket` | `authenticateToken` | `COLLECTOR` | Self active tickets (`userId`) + `serverNow` | `401`, `403`, `404 NO_ACTIVE_TICKET` |
| `GET /api/tickets/:id` | `authenticateToken` | All | Owner (Collector) or Assigned Series (Staff) | `400`, `401`, `403`, `404` |
| `POST /api/tickets/:id/cancel` *(F-05)* | `authenticateToken` | `COLLECTOR` | Ownership precedence before state (`WAITING`) | `400`, `401`, `403`, `404` |
| `GET /api/staff/tickets` | `authenticateToken` | `BOX_MASTER` | Assigned series + `isActive` + `serverNow` | `401`, `403` |
| `POST /api/staff/call-next` | `authenticateToken` | `BOX_MASTER` | Assigned series + Single serving (`SKIP LOCKED`) | `400`, `401`, `403`, `404`, `409` |
| `POST /api/staff/tickets/:id/start-unboxing` | `authenticateToken` | `BOX_MASTER` | Assigned series + Handler exclusive | `400`, `401`, `403`, `404` |
| `POST /api/staff/tickets/:id/complete` | `authenticateToken` | `BOX_MASTER` | Assigned series + Handler exclusive | `400`, `401`, `403`, `404` |
| `POST /api/staff/tickets/:id/no-show` *(F-06)* | `authenticateToken` | `BOX_MASTER` | Assigned series + Handler + `Δt >= 120s` | `400`, `401`, `403`, `404` |
| `PATCH /api/staff/series/:id/status` *(F-09)* | `authenticateToken` | `BOX_MASTER` | Assigned series + boolean body + idempotent | `400`, `401`, `403`, `404` |
| `GET /api/staff/analytics` *(F-08)* | `authenticateToken` | `BOX_MASTER` | Assigned series + `queueDate` partition | `400`, `401`, `403` |

## 3.5 Environment Variables Register
* `NODE_ENV` (`development`/`test`/`production`), `PORT` (`3000` container / `4000` local), `TZ` (`Asia/Bangkok`), `GIT_SHA` (40-char SHA), `VITE_APP_VERSION` (`v1.0.0-final`), `DATABASE_URL`, `DATABASE_URL_TEST`, `JWT_SECRET` (`>= 32 chars`), `JWT_EXPIRES_IN` (`8h`), `CORS_ORIGIN`, `BCRYPT_COST` (`10`), `SEED_COLLECTOR_PASSWORD`, `SEED_STAFF_PASSWORD`, `RATE_LIMIT_WINDOW_MS` (`900000`), `RATE_LIMIT_MAX` (`10`), `TRUST_PROXY_HOPS` (`1`), `CLIENT_DIST_DIR`.

## 3.6 Database Models & Concurrency Predicates (`server/prisma/schema.prisma`)
* Models: `User` (`Role`: `COLLECTOR | BOX_MASTER`, `tokenVersion`), `Series` (`code`, `name`, `isActive`), `StaffSeriesAssignment`, `QueueCounter` (`@@unique([seriesId, queueDate])`), `QueueTicket` (`TicketStatus`: `WAITING | CALLED | UNBOXING | COMPLETED | CANCELLED | NO_SHOW`, `forfeitedAt`).
* Partial Unique Indexes:
  ```sql
  -- Migration 0003 (BR-02 v2): 1 active ticket per collector per series (excludes COMPLETED, CANCELLED, NO_SHOW)
  CREATE UNIQUE INDEX unique_active_ticket_user_series ON "QueueTicket"("userId", "seriesId")
  WHERE status IN ('WAITING','CALLED','UNBOXING');

  -- Migration 0002 (BR-06): 1 active serving ticket per Box Master (excludes COMPLETED, CANCELLED, NO_SHOW)
  CREATE UNIQUE INDEX unique_active_staff_ticket ON "QueueTicket"("handledByStaffId")
  WHERE status IN ('CALLED','UNBOXING');
  ```
* Atomic Monotonic Numbering SQL: `INSERT INTO "QueueCounter" ... ON CONFLICT ("seriesId", "queueDate") DO UPDATE SET "lastNumber" = "QueueCounter"."lastNumber" + 1 RETURNING "lastNumber"`.

## 3.7 Cloud Deployment Architecture
```text
[GitHub Actions CI/CD (Keyless OIDC WIF)]
       │
       ├──► [Multi-Stage Docker Build: node:24-alpine (GIT_SHA + APP_VERSION)] ──► [Artifact Registry @sha256]
       ├──► [Cloud Run Job: popqueue-migrate] ───────────────────────────────────► [Cloud SQL PostgreSQL 16 (popqueue-pg)]
       └──► [Cloud Run Service: popqueue (Port 3000, min=0, max=1)] ─────────────► [Express API + Static Vite SPA]
```

---

# Appendix 4: All Feature Contracts with AC & STS (`F-01`..`F-09` & `S3-HARDEN`)

> ส่วนนี้รวบรวม Feature Contracts พร้อม Acceptance Criteria (AC) และ Software Test Specification (STS) ครบทั้ง 3 Sprints (`F-01..F-04` อัปเดตตาม Lab 6 `#47` & Lab 7 `BR-02 v2`, `F-05..F-07` Sprint 2, และ `F-08`, `F-09`, `S3-HARDEN` Sprint 3) ไว้ในเอกสารเล่มเดียวกันตามเกณฑ์ Rubric Part C

---

## 4.1 Feature Contract: `F-01` — Authentication & Role Identity (Sprint 1 + Lab 6 `#47`)
* **Scope & Linked Requirements:** `FR-01`, `FR-02`, `BR-04`, `NFR-01`, `NFR-02`. Seeded accounts login via `username`/`password` (Bcrypt `>=10`), stateless 8h HS256 JWT (`sub`, `role`, `tokenVersion`), immediate revocation on logout (`tokenVersion++`), and `/api/auth/me` profile + `assignedSeries`. *(Rate limit added in `S3-HARDEN`.)*
* **Endpoints:**
  * `POST /api/auth/login` → `200 { data: { token, user: { id, username, role, fullName } } }` | Errors: `400 VALIDATION_ERROR` *(incl. missing password — Lab 6 `#47`)*, `401 INVALID_CREDENTIALS` *(identical for wrong password & unknown username)*, `429 RATE_LIMIT_EXCEEDED` *(S3)*
  * `POST /api/auth/logout` (Bearer) → `200 { data: { success: true } }` | `401 UNAUTHENTICATED`
  * `GET /api/auth/me` (Bearer) → `200 { data: { id, username, fullName, role, assignedSeries } }` | `401 UNAUTHENTICATED`
* **Data & UI:** `User`, `StaffSeriesAssignment` (Migration `0001_init`); `/login` form + header Logout button clearing `localStorage`.
* **AC & STS Summary (`AC-01..AC-08` / `TEST-01..TEST-08U`):**
  | Test ID | AC | Level | Actual Test File | Verification Summary |
  | :---: | :---: | :---: | :--- | :--- |
  | `TEST-01` | `AC-01` | Integration | `server/tests/api/auth.test.ts` | Valid Collector & Box Master login → `200`, JWT `sub` & `role` match seed |
  | `TEST-02` | `AC-02` | Integration | `server/tests/api/auth.test.ts` | Wrong password & unknown user return identical `401 INVALID_CREDENTIALS` |
  | `TEST-03` | `AC-03` | Integration | `server/tests/api/auth.test.ts`, `unit/login-schema.test.ts` | Empty/missing `username`/`password` & malformed JSON → `400 VALIDATION_ERROR` (`DEF-02` `#47`) |
  | `TEST-04` | `AC-04` | Security | `server/tests/security/unauthenticated.test.ts` | Parameterized across all `protectedRoutes` (missing/garbage/tampered/expired/`alg:none`/`HS512`) → `401 UNAUTHENTICATED` |
  | `TEST-05` | `AC-05` | Integration | `server/tests/api/auth.test.ts` | Logout increments `tokenVersion` → old JWT rejected `401`; re-login succeeds `200` |
  | `TEST-06` | `AC-06` | Integration | `server/tests/api/auth.test.ts` | `/me` returns exact `assignedSeries` (`CRY`, `LAB`, `[]`) |
  | `TEST-07` | `AC-07` | Security | `server/tests/security/password-hash.test.ts` | All seeded DB `passwordHash` match Bcrypt cost `>= 10` |
  | `TEST-08U` | `AC-08` | Unit | `server/tests/unit/role-guard.test.ts` | `requireRole(['BOX_MASTER'])`: allows `BOX_MASTER`, rejects `COLLECTOR` (`403`) & missing `req.user` (`401`) |

---

## 4.2 Feature Contract: `F-02` — Queue Discovery & Safe Joining (Sprint 1 + Lab 7 `BR-02 v2` `#52`)
* **Scope & Linked Requirements:** `FR-03`, `FR-04`, `BR-01`, `BR-02 v2`, `BR-04`, `BR-09`, `NFR-03`, `NFR-04`, `NFR-06`. Public series catalog + Collector atomic daily monotonic queue joining with per-series single active ticket (`unique_active_ticket_user_series`, Migration `0003` zero-gap).
* **Endpoints:**
  * `GET /api/series` (Public) → `200 { data: [{ id, code, name, isActive, waitingCount }] }`
  * `POST /api/tickets/join` (Bearer `COLLECTOR`, `{ seriesId }`) → `201 { data: { ticketId, displayNumber, queueNumber, queueDate, status: "WAITING", seriesName, createdAt } }` | Errors: `400`, `401`, `403 FORBIDDEN_ROLE`, `404`, `409 DUPLICATE_ACTIVE_QUEUE`, `409 SERIES_CLOSED`
* **AC & STS Summary (`AC-09..AC-20` / `TEST-09..TEST-20`):**
  | Test ID | AC | Level | Actual Test File | Verification Summary |
  | :---: | :---: | :---: | :--- | :--- |
  | `TEST-09` | `AC-09` | Integration | `server/tests/api/series.test.ts` | Public `/api/series` returns `CRY`/`LAB`/`SKP` + accurate `waitingCount` |
  | `TEST-10` | `AC-10` | Integration | `server/tests/api/join.test.ts` | Valid join → `201 CRY-001 WAITING`, DB row matches JWT `userId` |
  | `TEST-11` | `AC-11` | Integration | `server/tests/api/join.test.ts` | Same-series duplicate → `409 DUPLICATE_ACTIVE_QUEUE` (counter unchanged); cross-series `LAB` → `201 LAB-001` (`BR-02 v2`) |
  | `TEST-12` | `AC-12` | Integration | `server/tests/api/join.test.ts` | Closed series `SKP` → `409 SERIES_CLOSED`, 0 rows created |
  | `TEST-13` | `AC-13` | Integration | `server/tests/api/join.test.ts` | Unknown UUID → `404`; invalid/missing `seriesId` → `400 VALIDATION_ERROR` |
  | `TEST-14` | `AC-14` | Security | `server/tests/api/join.test.ts` | Box Master → `403 FORBIDDEN_ROLE`; unauthenticated → `401` |
  | `TEST-15` | `AC-15` | Concurrency | `server/tests/concurrency/numbering.test.ts` | 50 simultaneous distinct joins → 50 × `201`, contiguous `1..50`, 0 duplicates |
  | `TEST-16` | `AC-16` | Concurrency | `server/tests/concurrency/duplicate.test.ts` | 10 same-series concurrent joins → 1 × `201` + 9 × `409` (`lastNumber=1`); 2 cross-series concurrent joins → 2 × `201` |
  | `TEST-17/17U` | `AC-17` | Unit/Int | `unit/queue-date.test.ts`, `concurrency/numbering.test.ts` | `Asia/Bangkok` midnight boundary resets `queueNumber` to `1` on new `queueDate` |
  | `TEST-18` | `AC-18` | Integration | `server/tests/concurrency/numbering.test.ts` | Completed `CRY-001` never reused; next join gets `CRY-002` |
  | `TEST-19` | `AC-19` | E2E | `e2e/join-queue.spec.ts` | Join `CRY` + cross-series `LAB` both display on `/my-ticket`; duplicate join shows `DUPLICATE_ACTIVE_QUEUE` |
  | `TEST-20` | `AC-20` | E2E | `e2e/responsive.spec.ts` | `375×667` zero horizontal overflow across `/login`, `/series`, `/my-ticket`, `/staff/counter` |

---

## 4.3 Feature Contract: `F-03` — Box Master Service Counter (Sprint 1)
* **Scope & Linked Requirements:** `FR-07..FR-10`, `BR-03..BR-07`. Assigned-series queue list, FIFO `call-next` with `FOR UPDATE SKIP LOCKED` + `unique_active_staff_ticket` (`STAFF_BUSY`), handler-only `start-unboxing` (`CALLED → UNBOXING`) and `complete` (`UNBOXING → COMPLETED`).
* **Endpoints:** `GET /api/staff/tickets`, `POST /api/staff/call-next`, `POST /api/staff/tickets/:id/start-unboxing`, `POST /api/staff/tickets/:id/complete` *(all `BOX_MASTER` only; extended with `serverNow` in `F-06` and `isActive` in `F-09`)*.
* **Deterministic Error Order on Transitions:** `401` → `403 FORBIDDEN_ROLE` → `400 VALIDATION_ERROR` → `404 RESOURCE_NOT_FOUND` → `403 FORBIDDEN_SERIES` → `403 FORBIDDEN_NOT_HANDLER` (`handledByStaffId !== null && !== staffId`) → `400 INVALID_STATE_TRANSITION`.
* **AC & STS Summary (`AC-21..AC-33` / `TEST-21..TEST-33`):**
  | Test ID | AC | Level | Actual Test File | Verification Summary |
  | :---: | :---: | :---: | :--- | :--- |
  | `TEST-21` | `AC-21` | Integration | `server/tests/api/staff-tickets.test.ts` | Series-isolated queue view (`CRY` vs `LAB`) + `isActive` & `serverNow` |
  | `TEST-22..25` | `AC-22..25` | Integration | `server/tests/api/call-next.test.ts` | FIFO call-next `200`, empty `404 EMPTY_QUEUE`, busy `409 STAFF_BUSY`, cross-series `403 FORBIDDEN_SERIES` |
  | `TEST-26..30` | `AC-26..30` | Integration/Unit | `api/staff-transition.test.ts`, `unit/state-machine.test.ts` | `start-unboxing` `200`, `complete` `200` → next call succeeds, invalid transitions `400` + `canTransition()` unit table (`TEST-28U`), cross-series `403`, non-handler `403 FORBIDDEN_NOT_HANDLER` |
  | `TEST-31` | `AC-31` | Security | `server/tests/api/staff-tickets.test.ts`, `call-next.test.ts`, `staff-transition.test.ts` | Collector rejected with `403 FORBIDDEN_ROLE` on all staff endpoints |
  | `TEST-32a/b` | `AC-32` | Concurrency | `server/tests/concurrency/call-next-concurrency.test.ts` | 2 staff concurrent call-next get distinct tickets (`SKIP LOCKED`); 1 staff 5x concurrent → 1 `200` + 4 `409 STAFF_BUSY` |
  | `TEST-33` | `AC-33` | E2E | `e2e/full-journey.spec.ts` | Full 2-browser Collector + Staff live polling journey + `GET /api/tickets/:id` completion verification |

---

## 4.4 Feature Contract: `F-04` — Ticket Inspection, Ownership & Persistence (Sprint 1 + Lab 7)
* **Scope & Linked Requirements:** `FR-05`, `FR-06`, `BR-04`, `NFR-02`, `NFR-05`. Multi-ticket `/my-ticket` (`data.tickets` sorted `createdAt ASC, id ASC` + `data.ticket` alias + `serverNow`), `GET /api/tickets/:id` ownership/series-isolated detail & completed history retrieval, and database restart persistence.
* **AC & STS Summary (`AC-34..AC-39` / `TEST-34..TEST-39`):**
  | Test ID | AC | Level | Actual Test File | Verification Summary |
  | :---: | :---: | :---: | :--- | :--- |
  | `TEST-34` | `AC-34` | Integration | `server/tests/api/my-ticket.test.ts` | Multi-series `data.tickets` + independent `waitingAhead` + `data.ticket` alias |
  | `TEST-35` | `AC-35` | Integration | `server/tests/api/my-ticket.test.ts` | No active ticket / completed → `404 NO_ACTIVE_TICKET`; Box Master → `403 FORBIDDEN_ROLE` |
  | `TEST-36` | `AC-36` | Integration | `server/tests/api/ticket-detail.test.ts` | Owner fetches `COMPLETED` ticket with all 4 timestamps (`createdAt..completedAt`) |
  | `TEST-37` | `AC-37` | Security | `server/tests/api/ticket-security.test.ts` | Foreign collector → `403 FORBIDDEN_OWNERSHIP` with zero metadata leak |
  | `TEST-38` | `AC-38` | Security | `server/tests/api/ticket-security.test.ts` | Assigned staff `200` (with `userFullName`), foreign staff `403 FORBIDDEN_SERIES`, missing `404`, bad UUID `400` |
  | `TEST-39` | `AC-39` | Infra | `scripts/test-persistence.mjs` | `docker compose restart db` preserves `WAITING`/`CALLED`/`COMPLETED` tickets & next join gets `CRY-004` |

---

## 4.5 Feature Contract: `F-05` — Queue Cancellation (Sprint 2 — Accepted `v0.4.0-sprint2` / `v0.5.0-d2-rc`)
* **Scope & Linked Requirements:** `FR-11`, `BR-01`, `BR-02 v2`, `BR-03`, `BR-04`. Collector cancels own `WAITING` ticket via atomic `updateMany` setting `CANCELLED` + `forfeitedAt = clock.now()`, immediately releasing quota while keeping `QueueCounter` monotonic.
* **Endpoint:** `POST /api/tickets/:id/cancel` (Bearer `COLLECTOR`) → `200 { data: { id, seriesId, displayNumber, status: "CANCELLED", forfeitedAt } }`
* **Error Order (`DEC-01` & Ownership Precedence):** `401` → `403 FORBIDDEN_ROLE` → `400 VALIDATION_ERROR` → `404 RESOURCE_NOT_FOUND` → `403 FORBIDDEN_OWNERSHIP` *(before state check, zero leak)* → `400 INVALID_STATE_TRANSITION`.
* **UI (`/my-ticket`):** Cancel button on `WAITING` cards, confirmation modal with double-submit disabled guard, success toast, clean empty state on `404 NO_ACTIVE_TICKET` (no red error alert).
* **AC & STS (`AC-41.1..41.11` / `TEST-41A..41L`):** `server/tests/api/cancel.test.ts`, `server/tests/concurrency/cancel-race.test.ts`, `server/tests/unit/state-machine.test.ts`, `client/src/tests/ticket.test.tsx`, `e2e/cancel-rejoin.spec.ts` *(all PASS on `v0.5.0-d2-rc`)*.

---

## 4.6 Feature Contract: `F-06` — Server-Enforced 120s No-Show & `serverNow` Sync (Sprint 2 — Accepted `v0.4.0-sprint2` / `v0.5.0-d2-rc`)
* **Scope & Linked Requirements:** `FR-12`, `BR-03`, `BR-05`–`BR-08`. Manual staff trigger `POST /api/staff/tickets/:id/no-show` enforcing `clock.now() - calledAt >= 120_000 ms` at server (`<120s` → `400 NO_SHOW_WINDOW_NOT_EXPIRED` with `details.remainingSeconds = Math.ceil(...)`), atomic `updateMany` releasing `STAFF_BUSY`, plus ISO `data.serverNow` on `/call-next`, `/my-ticket`, `/staff/tickets` syncing countdowns on both `/staff/counter` and `/my-ticket` (resolving Lab 6 `LIM-01`).
* **Error Order:** `401` → `403 FORBIDDEN_ROLE` → `404` → `403 FORBIDDEN_SERIES` → `403 FORBIDDEN_NOT_HANDLER` → `400 INVALID_STATE_TRANSITION` → `400 NO_SHOW_WINDOW_NOT_EXPIRED`.
* **AC & STS (`AC-42.1..42.3`, `AC-43.1..43.10` / `TEST-42A..42D`, `TEST-43A..43K`, `TEST-43U`):** `server/tests/api/no-show.test.ts`, `server/tests/concurrency/no-show-race.test.ts`, `server/tests/unit/state-machine.test.ts`, `client/src/tests/staff.test.tsx`, `client/src/tests/ticket.test.tsx` *(all PASS on `v0.5.0-d2-rc`)*.

---

## 4.7 Feature Contract: `F-07` — Public Queue Display Board (Sprint 2 — Accepted `v0.4.0-sprint2` / `v0.5.0-d2-rc`)
* **Scope & Linked Requirements:** `FR-13`, `NFR-02`, `NFR-06`. Unauthenticated `GET /api/public/queue-board` (`Cache-Control: no-store`, rate-limit exempt) using Prisma `select` Zero PII projection, `nowServing` (`CALLED`/`UNBOXING` sorted `calledAt ASC`), `upNext` (`UP_NEXT_LIMIT = 5`, sorted `queueDate ASC, queueNumber ASC`), hides closed empty series (`DEC-04`), shows closed active series with badge `"ปิดรับคิวใหม่"`, Kiosk UI `/board` with 3s polling, degraded error banner, and responsive `1920×1080` / `768px` / `375px`.
* **AC & STS (`AC-44.1..44.8` / `TEST-44A..44G`):** `server/tests/api/public-board.test.ts`, `client/src/tests/board.test.tsx`, `e2e/public-board.spec.ts`, `e2e/responsive.spec.ts` *(all PASS on `v0.5.0-d2-rc`)*.

---

## 4.8 Feature Contract: `F-08` — Daily Service Analytics (Sprint 3 — Issue `D3-I2` `#83`)
* **Purpose & Scope:** Daily KPI summary for `BOX_MASTER` scoped strictly to assigned series, partitioned strictly by `QueueTicket.queueDate` (`Asia/Bangkok`, default `getQueueDate(clock.now())`), NOT `createdAt`.
* **Linked Requirements:** `FR-14`, `BR-04`, `BR-05`, `NFR-02`, `NFR-06` | **DB Impact:** `None`.
* **API Specification:** `GET /api/staff/analytics?date=YYYY-MM-DD&seriesId=<optional-uuid>` (Bearer `BOX_MASTER`; registered in `server/tests/helpers/protected-routes.ts`!)
  ```json
  {
    "data": {
      "date": "2026-12-11",
      "series": [
        {
          "seriesCode": "CRY",
          "seriesName": "Crybaby Sunset Concert",
          "totalTickets": 25,
          "completedCount": 18,
          "cancelledCount": 3,
          "noShowCount": 2,
          "waitingCount": 2,
          "avgWaitTimeSeconds": 342,
          "avgServiceTimeSeconds": 185,
          "noShowRate": 0.10
        }
      ]
    }
  }
  ```
* **Formulas:**
  1. `totalTickets` = count of all tickets for that `(seriesId, queueDate)` across all statuses (`WAITING`, `CALLED`, `UNBOXING`, `COMPLETED`, `CANCELLED`, `NO_SHOW`).
  2. `noShowRate` = `(completedCount + noShowCount) === 0 ? 0 : Number((noShowCount / (completedCount + noShowCount)).toFixed(2))` (excludes `CANCELLED`).
  3. `avgWaitTimeSeconds` = `Math.round(avg((calledAt - createdAt) / 1000))` for tickets where `calledAt != null` (`0` if none).
  4. `avgServiceTimeSeconds` = `Math.round(avg((completedAt - startedAt) / 1000))` for `COMPLETED` tickets where `startedAt != null && completedAt != null` (`0` if none).
* **Deterministic Error Handling:** (1) `401 UNAUTHENTICATED`, (2) `403 FORBIDDEN_ROLE` (Collector), (3) `400 VALIDATION_ERROR` (invalid calendar `date` e.g. `2026-02-31`, `2026-99-99`, `invalid` or non-UUID `seriesId`), (4) `403 FORBIDDEN_SERIES` (unassigned `seriesId`).
* **UI Specification:** Analytics tab inside `/staff/counter` (`StaffCounterPage.tsx` / `StaffAnalyticsPanel.tsx`) with Date picker (default today ICT), per-series KPI cards, Loading Skeleton, Empty State (`totalTickets === 0`), Error Alert, Invalid Date Warning, Responsive `375px`–`1920px`.
* **AC & STS (`AC-45.1..45.4` / `TEST-45A..45E`):**
  | Test ID | AC | Level | Test File | Inputs | Expected Output |
  | :---: | :---: | :---: | :--- | :--- | :--- |
  | **`TEST-45A`** | `AC-45.1`, `AC-45.3` | Integration | `server/tests/api/analytics.test.ts` | Seed 18 Completed, 2 No-Show, 3 Cancelled, 2 Waiting with exact timestamps | `totalTickets: 25`, `completedCount: 18`, `noShowRate: 0.10`, `avgWaitTimeSeconds: 342`, `avgServiceTimeSeconds: 185` |
  | **`TEST-45B`** | `AC-45.2` | Security | `server/tests/api/analytics.test.ts`, `unauthenticated.test.ts` | (1) No auth; (2) Collector JWT; (3) `staff_labubu` `?seriesId=<CRY_ID>`; (4) `staff_crybaby` no filter | (1) `401`; (2) `403 FORBIDDEN_ROLE`; (3) `403 FORBIDDEN_SERIES`; (4) returns `CRY` only |
  | **`TEST-45C`** | `AC-45.3` | Boundary | `server/tests/api/analytics.test.ts` | Empty date (`date=2026-01-01`) | `200`, all counts `0`, `avgWaitTimeSeconds: 0`, `avgServiceTimeSeconds: 0`, `noShowRate: 0` |
  | **`TEST-45D`** | `AC-45.1`, `AC-45.3` | Integration | `server/tests/api/analytics.test.ts` | Tickets across 2 different `queueDate` values with manual Prisma timestamps | Strict `queueDate` isolation + exact hand-calculated averages |
  | **`TEST-45E`** | `AC-45.4` | Validation | `server/tests/api/analytics.test.ts` | `date=invalid`, `date=2026-99-99`, `date=2026-02-31`, `seriesId=not-uuid` | `400 VALIDATION_ERROR` for all cases |
  | **Client/E2E** | `AC-45.1..45.4` | Component / E2E | `client/src/tests/staff.test.tsx`, `e2e/analytics.spec.ts` | Staff toggles Analytics tab, selects date, verifies live completed + cancelled tickets | KPI cards render accurately; empty/error states handled; responsive |

---

## 4.9 Feature Contract: `F-09` — Series Availability Control (Sprint 3 — Accepted `v0.5.0-d2-rc` `#67`)
* **Scope & Linked Requirements:** `FR-15`, `BR-04`, `BR-05`, `BR-09`. `PATCH /api/staff/series/:id/status` (`{ isActive: boolean }`) scoped to assigned series; closed series blocks new joins (`409 SERIES_CLOSED`) while existing `WAITING`/`CALLED`/`UNBOXING` tickets continue normally through `callNext`/`startUnboxing`/`complete`; `GET /api/staff/tickets` includes `isActive` without filtering closed series out; Toggle Switch UI on `StaffCounterPage.tsx` with loading/disabled/toast/rollback-on-error.
* **AC & STS (`AC-46.1..46.5` / `TEST-46A..46F`):** `server/tests/api/series-toggle.test.ts`, `server/tests/api/staff-tickets.test.ts`, `client/src/tests/staff.test.tsx` *(all PASS on `v0.5.0-d2-rc`)*.

---

## 4.10 Contract: `S3-HARDEN` — Login Rate Limiting & Multi-Hop Proxy Trust (Sprint 3 — Issue `D3-I3` `#86`)
* **Purpose & Scope:** Protect `POST /api/auth/login` against brute-force attempts (`NFR-07`) while keeping `/api/health`, `/api/v1/health`, `/api/ready`, and `/api/public/queue-board` 100% exempt. | **DB Impact:** `None` (in-memory store; Cloud Run set to `--max-instances 1` per `DEC-07`).
* **Technical Specification:**
  * Express Proxy Trust: `app.set('trust proxy', options.trustProxyHops ?? config.TRUST_PROXY_HOPS);` (default `1` hop for Cloud Run).
  * Zod Env (`server/src/config/env.ts` + `.env.example` + `server/.env.example`): `RATE_LIMIT_WINDOW_MS` (`default(900000)`), `RATE_LIMIT_MAX` (`default(10)`), `TRUST_PROXY_HOPS` (`default(1)`).
  * Exact HTTP `429` Envelope + Header `Retry-After: <seconds>`:
    ```json
    {
      "error": {
        "code": "RATE_LIMIT_EXCEEDED",
        "message": "Too many login attempts from this IP, please try again after 15 minutes",
        "statusCode": 429
      }
    }
    ```
  * Test Isolation: `server/tests/setup.ts` and `e2e/playwright.config.ts` set `RATE_LIMIT_MAX='1000'` so existing Vitest (`auth.test.ts` 14 logins) and Playwright E2E suites do not trip `429`, while `rate-limit.test.ts` instantiates `createApp({ rateLimit: { max: 10, ... }, trustProxyHops: 1 })` explicitly and `env.test.ts` validates default `10`.
  * Lockfile Sync Rule (npm 10+/11+): sync `server/package-lock.json` via `cd server && npm install --package-lock-only --workspaces=false && npm ci --dry-run --workspaces=false`.
* **AC & STS (`AC-47.1..47.3` / `TEST-47A..47D`):**
  | Test ID | AC | Level | Test File | Inputs | Expected Output |
  | :---: | :---: | :---: | :--- | :--- | :--- |
  | **`TEST-47A`** | `AC-47.1` | Security | `server/tests/security/rate-limit.test.ts` | 11 calls to `POST /api/auth/login` from same IP (`max: 10, windowMs: 900_000`) | 1–10: `200`/`401`; 11th: `429 RATE_LIMIT_EXCEEDED` with exact contract message + `Retry-After > 0` |
  | **`TEST-47B`** | `AC-47.1` | Boundary | `server/tests/security/rate-limit.test.ts` | Deterministic window reset (`windowMs: 1500` with `{}` `400` payload bypassing bcrypt, or `windowMs: 3000` with login) → wait `windowMs + 200ms` → retry | 11th hits `429`; after window reset request succeeds (`400`/`401`/`200`, NOT `429`) |
  | **`TEST-47C`** | `AC-47.3` | Exemption | `server/tests/security/rate-limit.test.ts` | 20 rapid calls each to `/api/health`, `/api/v1/health`, `/api/ready`, `/api/public/queue-board` | `200` on every call (`0` responses with `429`) |
  | **`TEST-47D`** | `AC-47.2` | Security / Multi-Hop | `server/tests/security/rate-limit.test.ts` | `trustProxyHops: 1`: 10x `X-Forwarded-For: 198.51.100.1, 203.0.113.10` → 11th changes spoofed left IP to `198.51.100.99, 203.0.113.10` → then `198.51.100.1, 203.0.113.20` (Client B) | 11th on `203.0.113.10` STILL returns `429` (anti-spoofing proven); Client B `203.0.113.20` gets `200`/`401`/`400` unaffected |
  | **`TEST-ENV`** | Config | Unit | `server/tests/unit/env.test.ts` | `loadConfig({ DATABASE_URL, JWT_SECRET })` | Defaults `RATE_LIMIT_WINDOW_MS: 900000`, `RATE_LIMIT_MAX: 10`, `TRUST_PROXY_HOPS: 1` |

---

# Appendix 5: Sprint 3 Backlog, Cross-Feature Checks & Verbatim Evidence Archive

## 5.1 Milestone `#6` Execution Backlog (`Sprint 3 – Final Delivery (v1.0.0-final)`)
| Key | GitHub Issue | Branch | Author | Reviewer | Scope Summary |
| :---: | :---: | :--- | :---: | :---: | :--- |
| **`D3-I1`** | **`#82`** | `docs/sprint3-i01-governance-contract` | `@Theerawat82` | `@apfirst13` | `AGENTS.md` sync + Deliverable 3 Master Contract & Source Spec Baseline (`v1.0`) |
| **`D3-I2`** | **`#83`** | `feature/sprint3-d3-i02-f08-analytics` | `@Theerawat82` | `@apfirst13` | `F-08` Daily Service Analytics Backend, Staff Console Tab, TDD & E2E |
| **`D3-I3`** | **`#86`** | `feature/sprint3-i03-s3-harden` | `@apfirst13` | `@Theerawat82` | `S3-HARDEN` Login Rate Limit, Multi-Hop Proxy Trust, Lockfile Sync & `--max-instances 1` |
| **`D3-I4`** | **`#80`** | `fix/sprint3-i04-version-readme-docs` | `@apfirst13` | `@Theerawat82` | Footer Version Badge (`v1.0.0-final`), `README.md` Overhaul & Final Source Docs Freeze |
| **`D3-I5`** | **`#84`** | Release PR `sprint3-staging → main` | `@Theerawat82` | `@apfirst13` | Single-SHA Release (`v1.0.0-rc1 → v1.0.0-final`), Cloud SQL Persistence & Independent UAT (`UAT-01..15`) |
| **`D3-I6`** | **`#85`** | `docs/sprint3-i06-final-delivery-report` *(not merged to `main`)* | Co-Authors | Co-Review | Joint Demo Video (≤ 4 min), Final Evidence Archive & Self-Contained 100-pt PDF |

## 5.2 Cross-Feature Checks (`CF-01` – `CF-08`)
| Check ID | Interaction | Verified Invariant | Status (`v1.3` Baseline → Final) |
| :---: | :--- | :--- | :---: |
| **`CF-01`** | `cancel` × `call-next` | Cancelled ticket excluded; concurrent race yields deterministic loser (`404`/`400`) | `accepted (088dea7)` → `[TBD on v1.0.0-final]` |
| **`CF-02`** | `no-show` × `call-next` | After `NO_SHOW`, staff exits `STAFF_BUSY` and calls next immediately | `accepted (088dea7)` → `[TBD on v1.0.0-final]` |
| **`CF-03`** | `cancel` × Multi-Ticket (`BR-02 v2`) | Cancelling 1 series keeps other series active; last ticket yields clean empty state | `accepted (088dea7)` → `[TBD on v1.0.0-final]` |
| **`CF-04`** | `series-toggle` × `join` | Closed series rejects new joins with `409 SERIES_CLOSED` | `accepted (088dea7)` → `[TBD on v1.0.0-final]` |
| **`CF-05`** | `series-toggle` × `/board` | Closed series with active tickets displays `"ปิดรับคิวใหม่"`; empty closed hidden (`DEC-04`) | `accepted (088dea7)` → `[TBD on v1.0.0-final]` |
| **`CF-06`** | `cancel`/`no-show` × `/board` | Cancelled/No-Show tickets vanish on next 3s poll | `accepted (088dea7)` → `[TBD on v1.0.0-final]` |
| **`CF-07`** | Role Guard Consistency | All post-S1 endpoints (`F-05`, `F-06`, `F-08`, `F-09`) enforce `401`/`403 FORBIDDEN_ROLE` | `tested (96e7a91)` → `[TBD on v1.0.0-final]` |
| **`CF-08`** | Full 3-Sprint Regression | Zero regression across Sprint 1/2/3 E2E & unit/integration suites | `tested (0a64210 — 291/291)` → `[TBD on v1.0.0-final]` |

## 5.3 Verbatim Final Execution Logs Archive (`v1.0.0-final`)
*(Populated on `docs/sprint3-i06-final-delivery-report` directly from the frozen `v1.0.0-final` commit `S_final_main`: verbatim `typecheck`, `lint`, `build`, Server/Client Vitest counts, Playwright E2E, `test:persistence`, R4 positive-control + zero-skip check, Cloud Run deploy/smoke output, Cloud SQL Pre/Post-deploy `ticketId` JSON, and Demos 1–7 captures.)*

---

# Appendix 6: Reproducible Setup, Cloud Run Operations & Safe Test Accounts

## 6.1 Reproducible Local Setup & Verification Commands (Windows PowerShell)
```powershell
# 1. Clone and checkout the assessed immutable release tag on main
git clone https://github.com/apfirst13/PopQueue_BFteam.git PopQueue
cd PopQueue
git checkout tags/v1.0.0-final

# 2. Copy sanitized local-dev environment templates (NEVER commit .env or use dev passwords in Prod)
Copy-Item .env.example .env
Copy-Item server/.env.example server/.env
Copy-Item client/.env.example client/.env

# 3. Install monorepo dependencies
npm install

# 4. Start local PostgreSQL 16 container & create isolated test database
docker compose up -d db
docker compose exec db psql -U popqueue -c "CREATE DATABASE popqueue_test;"

# 5. Apply Prisma migrations & seed synthetic accounts/series (replace <LOCAL_DB_PASSWORD> from local .env)
npm run db:migrate
npm run db:seed
$env:DATABASE_URL="postgresql://popqueue:<LOCAL_DB_PASSWORD>@localhost:5432/popqueue_test?schema=public"
npx prisma migrate deploy --schema server/prisma/schema.prisma
npm run db:seed
Remove-Item Env:DATABASE_URL

# 6. Run full quality & regression suites
npm run typecheck
npm run lint
npm run build
npm test
npm run test:e2e
npm run test:persistence

# 7. Run application locally (Option A: 2 Terminals | Option B: Docker Compose)
# Option A — Terminal 1 (API :4000): npm run dev
# Option A — Terminal 2 (UI  :3000): npm run dev --workspace=client
# Option B — Unified Docker Compose: docker compose up -d --build  (Frontend :5173, API Health :3000/api/health)
```

## 6.2 Cloud Run Deployment & Rollback Reference (`.github/workflows/deploy.yml`)
* **GCP Resources:** Project `cpe334-bfteam` (`asia-southeast1`), Cloud Run Service `popqueue` (`--min-instances 0`, `--max-instances 1`), Cloud SQL `popqueue-pg`, Cloud Run Job `popqueue-migrate`.
* **Secrets & Auth:** Keyless OIDC WIF (`github-actions` / `github-main`, zero static JSON keys); GCP Secret Manager secrets provisioned by `deploy/deploy.sh` (`popqueue-database-url`, `popqueue-jwt-secret`, `popqueue-admin-password`, `popqueue-demo-password`), plus GitHub Actions `secrets.SMOKE_PASSWORD` in `.github/workflows/deploy.yml`.
* **Automated Deploy:** Triggered on Release PR merge into `main` → runs `ci-docker.yml` (`test-and-docker`) → builds multi-stage image (`GIT_SHA` + `APP_VERSION`) → `deploy/release.sh` (immutable `@sha256` digest → `popqueue-migrate --wait` → update service) → `deploy/smoke_test.py`.
* **Rollback:** Trigger `deploy.yml` via `workflow_dispatch` with `image_tag=<previous-40-char-sha>` (skips rebuild/migration, restores exact `@sha256` digest) or shift traffic via `gcloud run services update-traffic popqueue --region=asia-southeast1 --project=cpe334-bfteam --to-revisions=<PREVIOUS_REVISION>=100`.

## 6.3 Sanitized Synthetic Test Accounts (Zero Real Secrets)
> **Credential Handling:** Local dev passwords live only in local `.env` (from `.env.example`). Live Cloud Run (`https://popqueue-5now4hkvsa-as.a.run.app`) passwords are supplied exclusively via the **Private Course Handoff on LEB2** — never committed to Git or printed in this PDF.

| Role | Username | Assigned Series | Primary Test / UAT Scenarios |
| :---: | :--- | :---: | :--- |
| `COLLECTOR` | `collector1` | `[]` | Primary join (`CRY`), multi-series (`LAB`), cancel (`F-05`), re-join |
| `COLLECTOR` | `collector2` | `[]` | FIFO order (`UAT-03`), `BR-02 v2` duplicate/closed (`UAT-04-v2`), No-Show (`F-06`) |
| `COLLECTOR` | `collector3` | `[]` | Logout token revocation (`UAT-06`), ownership owner (`UAT-07`) |
| `COLLECTOR` | `collector4` | `[]` | Cross-user unauthorized access (`403 FORBIDDEN_OWNERSHIP`, `UAT-07`) |
| `COLLECTOR` | `collector5` .. `collector6` | `[]` | Persistence & completed history (`UAT-08`), concurrency & pre/post-deploy check |
| `BOX_MASTER` | `staff_crybaby` | `CRY` | Primary `CRY` counter: Call, Start, Complete, No-Show, Toggle (`F-09`), Analytics (`F-08`) |
| `BOX_MASTER` | `staff_crybaby2` | `CRY` | Handler-exclusive check (`403 FORBIDDEN_NOT_HANDLER`, `UAT-07`) & 2-staff concurrency |
| `BOX_MASTER` | `staff_labubu` | `LAB` | `LAB` counter: Empty queue (`404`), cross-series `403`, No-Show (`F-06`), Analytics (`F-08`) |
