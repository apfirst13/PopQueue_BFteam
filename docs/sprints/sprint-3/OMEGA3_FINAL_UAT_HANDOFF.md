# PopQueue — คู่มือ Independent UAT & Re-Test (Deliverable 3 Final Release `v1.0.0-rc1`)

> **Product Team:** BFteam (`@Theerawat82`, `@apfirst13`)  
> **Independent UAT Team:** Team Omega-3 (`@PhraewaS`, `@guluJa`) หรือผู้ทดสอบอิสระนอกทีม BFteam  
> **Assessed Release Tag / Commit SHA:** **`v1.0.0-rc1`** — `main` commit **`84016cc82efcb4652ef0e941bdaf25a0948a3d8e`** (`84016cc`)  
> **Live Production URL (Google Cloud Run):** https://popqueue-5now4hkvsa-as.a.run.app  
> **Live Cloud Run Revision:** `popqueue-00011-962` (`--max-instances=1`, Migrate `popqueue-migrate-ppv42`, Deploy Run `#48925758972`)  
> **Related Governance Issue:** `#84` (`D3-I5`)  
> **กฎความปลอดภัย:** ห้ามใส่รหัสผ่านจริงหรือ JWT Token (`Authorization: Bearer ...`) ลงใน GitHub PR/Issue Comment, ไฟล์ Log หรือภาพแคปหน้าจอ หากมี Token ให้ Mask เป็น `REDACTED` ก่อนทุกครั้ง

---

## 1. เอกสารและไฟล์ใน Repo ที่ใช้เป็นเกณฑ์ตรวจ (What to Check Against)

ผู้ทดสอบสามารถเปิดดูสเปก, สัญญา API/Business Rules, และหลักฐานตั้งต้นได้จากไฟล์เหล่านี้ใน Repository:

| หัวข้อ | ไฟล์ / ลิงก์ใน Repository | ใช้ตรวจอะไร |
| :--- | :--- | :--- |
| **Master Spec & All Contracts (Source of Truth)** | [docs/sprints/sprint-3/PopQueue_Deliverable_3_Master.md](PopQueue_Deliverable_3_Master.md) (`v1.3`) | **Appendix 1:** SRS (`FR-01..15`, `BR-01..09`, `NFR-01..07`, `DEC-01..07`)<br>**Appendix 2:** Feature Inventory & AC Register (`AC-01..AC-47`)<br>**Appendix 3:** System SDS & Backend Auth/Role Matrix<br>**Appendix 4:** Feature Contracts `F-01..F-09` & `S3-HARDEN` |
| **Setup & Runbook (`README.md`)** | [README.md](../../../README.md) | ตรวจคู่มือติดตั้ง, Env vars, สคริปต์รัน/เทสต์, และบัญชีทดสอบ |
| **Release PR บน `main`** | [PR #92](https://github.com/apfirst13/PopQueue_BFteam/pull/92) (`84016cc`) | รายละเอียดฟีเจอร์ Sprint 3 (`F-08`, `S3-HARDEN`, `LIM-02/TD-04`) |
| **Cloud Run Deploy Pipeline** | [Deploy Run #48925758972](https://github.com/apfirst13/PopQueue_BFteam/actions/runs/48925758972) | ผล CI (`232` Server + `46` Client), Docker build (`v1.0.0-final`), Migrate `popqueue-migrate-ppv42`, Revision `popqueue-00011-962`, Smoke test |
| **Re-test Targets (จาก Lab 6 / D2)** | [Issue #47](https://github.com/apfirst13/PopQueue_BFteam/issues/47) (Missing password `400` + `LIM-01` Timer Sync), [Issue #80](https://github.com/apfirst13/PopQueue_BFteam/issues/80) (`LIM-02` Footer `v1.0.0-final`) | ยืนยันว่า Defect & Known Limitations เดิมถูกแก้ไขจริงบน `84016cc` |

---

## 2. วิธีเข้าตรวจงานและข้อควรระวังสำคัญ (How to Access & Test Safely)

### 2.1 เช็กความพร้อมระบบก่อนเริ่ม (15 วินาที)
1. เปิด https://popqueue-5now4hkvsa-as.a.run.app/api/health → ต้องได้:
   ```json
   {"status":"ok","commit":"84016cc82efcb4652ef0e941bdaf25a0948a3d8e"}
   ```
2. เปิด https://popqueue-5now4hkvsa-as.a.run.app/api/ready → ต้องได้ `{"db":"connected"}`
3. เปิด https://popqueue-5now4hkvsa-as.a.run.app/login → ตรวจแถบ Footer ด้านล่างต้องแสดง:
   **`PopQueue v1.0.0-final • Commit: 84016cc`**
4. เปิด https://popqueue-5now4hkvsa-as.a.run.app/board → ตรวจว่า `CRY` และ `LAB` เปิดอยู่ทั้งคู่และคิวว่าง (`waitingCount: 0`)

### 2.2 ข้อมูลบัญชีทดสอบ & UUID ซีรีส์ (รหัสผ่านส่งแยกทางแชตส่วนตัว)
> **หมายเหตุ:** รหัสผ่านของบัญชี `COLLECTOR` และ `BOX_MASTER` ส่งแยกให้ทางแชตส่วนตัว (ห้ามเผยแพร่ใน GitHub หรือรูปแคป)

| Role | Username | Assigned Series | ใช้ในเคส |
| :---: | :--- | :---: | :--- |
| `COLLECTOR` | `collector1` .. `collector5` | `[]` | `UAT-01..04-v2`, `06..14` |
| `BOX_MASTER` | `staff_crybaby` | `CRY` | เคาน์เตอร์หลัก `CRY` (`UAT-01..14`) |
| `BOX_MASTER` | `staff_crybaby2` | `CRY` | พนักงานคนที่ 2 ของ `CRY` สำหรับตรวจ `403 FORBIDDEN_NOT_HANDLER` (`UAT-07`) |
| `BOX_MASTER` | `staff_labubu` | `LAB` | เคาน์เตอร์ `LAB` (`UAT-05`, `07`, `11`, `14`) |

- **UUID ซีรีส์บน Production (`popqueue-00011-962`):**
  - `CRY` (Crybaby Sunset Concert — **เปิด**): `c15d6745-97aa-4784-a38a-da06c09817be`
  - `LAB` (Labubu Macaron — **เปิด**): `c01fc3db-399f-4490-b633-7a3829756a25`
  - `SKP` (Skullpanda Closed Demo — **ปิด**): `057416e7-1fa4-4214-8cb2-e817dbab4a01`

### 2.3 กฎสำคัญ 3 ข้อระหว่างทดสอบ (ป้องกันติด Rate Limit & Session ชน)
1. **เปิด 2 หน้าต่างแยก Session:** เนื่องจาก JWT เก็บใน `localStorage` ให้ใช้ **Window A (Normal Browser)** สำหรับฝั่ง Collector และ **Window B (Incognito/Private)** สำหรับฝั่ง Box Master (ห้ามเปิด Incognito 2 บานพร้อมกันเพราะแชร์ `localStorage` เดียวกัน)
2. **ระวัง Rate Limit (`S3-HARDEN` = `10 ครั้ง / 15 นาที / IP`, นับ Login ที่สำเร็จด้วย!):**
   - ล็อกอินแค่ครั้งเดียวต่อโปรไฟล์ อย่ากด Logout/Login ซ้ำไปมาเกินจำเป็น
   - **ให้รัน `UAT-15` (ยิง Login 11 ครั้งเพื่อตรวจ `429`) เป็นเคสสุดท้ายเท่านั้น!** (ไม่งั้น IP ของคุณจะถูกล็อก 15 นาที)
3. **วิธีตรวจ `UAT-14` (Daily Analytics):** ตัวเลขเป็นยอดสะสมของทั้งวัน `2026-12-12` (รวมคิวจาก `UAT-01..13` และคิวทดสอบก่อนหน้า) ให้ **จดตัวเลขก่อนเริ่มเคส `UAT-14`** แล้วทำเพิ่ม 1 Complete เพื่อตรวจว่ายอดเพิ่มขึ้นตรงตามที่ทำ (`delta = +1`)

---

## 3. รายการทดสอบครบ 15 เคส (`UAT-01` – `UAT-15`)

> **กรณีมีเวลาจำกัด (~30 นาที):** สามารถยึดเคสที่มีเครื่องหมาย ⭐ (9 เคสหลักที่เพิ่ม/เปลี่ยนแปลงหลัง Lab 6) เป็นลำดับความสำคัญแรก แล้วค่อยเก็บเคส Regression เดิม (`UAT-02`, `03`, `05`, `07`, `08`, `09`) ให้ครบทั้ง 15 เคสครับ

| Case ID | Priority | ฟีเจอร์ / ขอบเขตที่ตรวจ | ขั้นตอนทดสอบ (UI / API) | ผลลัพธ์ที่คาดหวัง (Expected) | หลักฐานที่ควรเก็บ |
| :---: | :---: | :--- | :--- | :--- | :--- |
| **`UAT-01`** | ⭐ | Health, Ready, Series, Login & Footer `v1.0.0-final` (`LIM-02` / `#80`) | เปิด `/api/health`, `/api/ready`, `/login`; ล็อกอิน `collector1` (Window A) และ `staff_crybaby` (Window B) | `commit: 84016cc...`, `db: connected`; Footer แสดง **`PopQueue v1.0.0-final • Commit: 84016cc`**; Collector ไป `/series`, Staff ไป `/staff/counter` | ภาพแคป Footer บน `/login` หรือ `/series` |
| **`UAT-02`** | Reg | Full Unboxing Lifecycle (`F-02`, `F-03`, `F-04`) + 3s Polling | `collector1` Join `CRY` → `staff_crybaby` Call Next → Verify & Start Unboxing → Complete | `/my-ticket` เปลี่ยนสถานะอัตโนมัติใน 3–6s (`WAITING → CALLED → UNBOXING → Empty`) โดยไม่ต้องกดรีเฟรช | ภาพแคปสถานะ `CALLED` หรือ `UNBOXING` |
| **`UAT-03`** | Reg | FIFO Order & `waitingAhead` Auto-Decrement | `collector1` และ `collector2` Join `CRY` ตามลำดับ → `staff_crybaby` Call Next & Complete ทีละใบ | `collector2` เห็น `waitingAhead: 1` และลดเป็น `0` เองเมื่อ `collector1` ถูกเรียก; เรียกตาม FIFO ถูกต้อง | ภาพแคป `waitingAhead` |
| **`UAT-04-v2`** | ⭐ | **Lab 7 Re-test (`BR-02 v2`):** Cross-Series OK, Same-Series `409`, Closed `SKP` `409` | `collector2` Join `CRY` + Join `LAB` → กด Join `CRY` ซ้ำ → ยิง API Join `SKP` → เคลียร์ตั๋วทั้ง 2 ใบ | ถือ `CRY` และ `LAB` พร้อมกันได้ (2 การ์ดบน `/my-ticket`); Join `CRY` ซ้ำได้ `409 DUPLICATE_ACTIVE_QUEUE`; Join `SKP` ได้ `409 SERIES_CLOSED` | ภาพแคป `/my-ticket` มี 2 ซีรีส์ + error `409` |
| **`UAT-05`** | Reg | Empty Queue `404`, `STAFF_BUSY` `409`, Invalid Transition `400` | ใช้ PowerShell Helper §4.1 (หรือ Postman): `staff_labubu` Call Next ตอนคิวว่าง → `staff_crybaby` Call Next ขณะมีตั๋ว → Call ซ้ำตอน Busy → กด Complete ข้ามขั้นจาก `CALLED` → เคลียร์ตั๋ว | คิวว่าง `404 EMPTY_QUEUE`; เรียกซ้ำ `409 STAFF_BUSY`; ข้ามขั้น `400 INVALID_STATE_TRANSITION` | JSON response log |
| **`UAT-06`** | ⭐ | **Lab 6 `#47` Re-test:** Missing Password `400`, Auth `401`, Role `403`, Logout Revocation | ใช้ PowerShell Helper §4.2: ยิง Login password ว่าง (`400`), Login ผิด (`401` uniform); ในเบราว์เซอร์ Collector เข้า `/staff/counter` (`403` / `/forbidden`), Staff เข้า `/series` (`403`); Logout แล้วนำ JWT เดิมยิง `/api/auth/me` | `400 VALIDATION_ERROR` (ยืนยัน `#47` ไม่หลุด `500`), `401 INVALID_CREDENTIALS`, หน้า `/forbidden`, JWT หลัง Logout ได้ `401 UNAUTHENTICATED` | ภาพแคป `/forbidden` + JSON log (mask token) |
| **`UAT-07`** | Reg | Backend Isolation: Ownership `403`, Series `403`, Handler `403` (`staff_crybaby2`), `400`/`404` | ใช้ PowerShell Helper §4.3: `collector3` Join `CRY` → `collector4` ดึง `GET /api/tickets/:id`; `staff_labubu` ยิง `CRY`; `staff_crybaby` Call Next → **`staff_crybaby2`** ยิง `start-unboxing`; ยิง UUID ปลอม → เคลียร์ตั๋ว | `403 FORBIDDEN_OWNERSHIP`, `403 FORBIDDEN_SERIES`, `403 FORBIDDEN_NOT_HANDLER`, `400`/`404` ครบทุกข้อ | JSON response log |
| **`UAT-08`** | Reg | Reload Persistence & Completed History (`GET /api/tickets/:id`) | `collector5` Join `CRY` → กด **F5** หน้า `/my-ticket` → `staff_crybaby` Call/Start/Complete → ดึง `GET /api/tickets/:id` | ตั๋วอยู่ครบหลัง F5; หลัง Complete ดึงประวัติ `createdAt`, `calledAt`, `startedAt`, `completedAt` ได้ครบ | JSON response log |
| **`UAT-09`** | Reg | Responsive Layout (`375×667` Mobile & `1920×1080` Desktop/TV `/board`) | เปิด Chrome DevTools ตรวจ `375×667` ทุกหน้า (`/login`, `/series`, `/my-ticket`, `/staff/counter`, `/board`) และ `1920×1080` บน `/board` (เช็กใน Console: `document.documentElement.scrollWidth <= window.innerWidth`) | คืนค่า `true` ทุกหน้า ไม่มีแถบเลื่อนแนวนอนหรือข้อความทับซ้อน | ภาพแคป 375px & 1920px |
| **`UAT-10`** | ⭐ | **Sprint 2 (`F-05`):** Collector Self-Cancel + Modal + Monotonic Re-join (`BR-01`) | `collector1` Join `CRY` → กดยกเลิกใน `/my-ticket` → ยืนยัน Modal → ตรวจ Empty State → กด Join `CRY` ใหม่ → Cancel ทิ้งเพื่อเคลียร์คิว | สถานะเป็น `CANCELLED`, Empty State สะอาด, Re-join ได้เลขคิวถัดไปไม่ซ้ำเลขเดิม | ภาพแคป Modal ยกเลิก + เลขคิวใหม่ |
| **`UAT-11`** | ⭐ | **Sprint 2 (`F-06` & `LIM-01` Re-test):** Refresh Timer Sync + `>=120s` No-Show | `collector2` Join `LAB` → `staff_labubu` Call Next → รอ ~15 วินาทีแล้วกด **F5** หน้า `/my-ticket` → ลองกด/ยิง `no-show` ก่อนครบ 120s → รอครบ `>=120s` แล้วกด **Mark No-Show** | หลัง F5 เวลานับถอยหลังเดินต่อจากเวลาจริง **ไม่รีเซ็ตกลับ `02:00`** (`LIM-01` fixed!); `<120s` ปฏิเสธ `400 NO_SHOW_WINDOW_NOT_EXPIRED`; `>=120s` สำเร็จเป็น `NO_SHOW` และพนักงานหลุด `STAFF_BUSY` | ภาพแคป Timer หลัง F5 + สถานะ `NO_SHOW` |
| **`UAT-12`** | ⭐ | **Sprint 2 (`F-07`):** Public Queue Display Board `/board` (Unauthenticated + Zero PII) | เปิด `/board` ใน Incognito **โดยไม่ล็อกอิน** ขณะมีตั๋ว `CALLED` และ `WAITING` + ตรวจ `GET /api/public/queue-board` | แสดง `Now Serving`, `Up Next`, `Waiting Count` อัปเดตเองทุก 3s และ **ไม่มีชื่อ/username/userId/PII** ทั้งในหน้าจอและ JSON | ภาพแคป `/board` + JSON snippet |
| **`UAT-13`** | ⭐ | **Sprint 3 (`F-09`):** Series Availability Toggle (Close & Re-open) | `collector1` Join `CRY` → `staff_crybaby` สลับสวิตช์ปิด `CRY` → ดู `/board` → `collector2` ลอง Join `CRY` → `staff_crybaby` Call/Start/Complete ตั๋วค้างของ `collector1` → สลับสวิตช์เปิด `CRY` กลับ | `/board` แสดงป้าย `"ปิดรับคิวใหม่"`; คิวใหม่โดน `409 SERIES_CLOSED`; แต่ตั๋วค้างเดิมจบได้ตามปกติ; เปิดกลับแล้ว Join ได้ | ภาพแคปสวิตช์ปิด + ป้ายบน `/board` |
| **`UAT-14`** | ⭐ | **Sprint 3 (`F-08`):** Daily Service Analytics Delta Check + Validation & Role Guards | `staff_crybaby` เปิดแท็บ **Analytics** ใน `/staff/counter` → **จดยอดก่อนเริ่ม** → ทำเพิ่ม 1 Complete → รีเฟรชตรวจยอดเพิ่ม `+1`; ใช้ Helper §4.4 ยิง `date=2026-02-31` (`400`) และให้ Collector ยิง `/api/staff/analytics` (`403`) | ยอด `totalTickets` / `completedCount` เพิ่ม `+1` ตรงจริง, Bad Date `400 VALIDATION_ERROR`, Collector `403 FORBIDDEN_ROLE`, Unassigned series `403 FORBIDDEN_SERIES` | ภาพแคปแท็บ Analytics + JSON log |
| **`UAT-15`** | ⭐ *(รันสุดท้าย!)* | **Sprint 3 (`S3-HARDEN`):** 11th Login `429 RATE_LIMIT_EXCEEDED` + `Retry-After` + Exempt Endpoints `200` | **รันเป็นเคสสุดท้ายเท่านั้น!** ใช้ PowerShell Helper §4.5 ยิง `POST /api/auth/login` 11 ครั้งติดกัน → ทันทีที่โดน `429` ยิง `/api/health`, `/api/v1/health`, `/api/ready`, `/api/public/queue-board` | ครั้งที่ 11 คืน **`429 RATE_LIMIT_EXCEEDED`** (`"Too many login attempts from this IP, please try again after 15 minutes"`) + Header **`Retry-After > 0`**; ทั้ง 4 endpoints ยกเว้นคืน **`200`** ทั้งหมด | Output Terminal / ภาพแคป `429` + `Retry-After` + `200` |

---

## 4. คำสั่ง PowerShell Helper สำหรับเคส API (Copy-Paste รันได้เลย — ปลอดรหัสผ่านใน Log)

> **คำแนะนำ:** ก๊อปทีละบล็อกไปวางใน Windows PowerShell (ไม่ได้พิมพ์รหัสผ่านหรือ JWT token ออกหน้าจอ)

### 4.1 Helper สำหรับ `UAT-05` (Empty Queue `404`, `STAFF_BUSY` `409`, Invalid Transition `400`)
```powershell
$base = "https://popqueue-5now4hkvsa-as.a.run.app"
$CRY = "c15d6745-97aa-4784-a38a-da06c09817be"
$LAB = "c01fc3db-399f-4490-b633-7a3829756a25"
function Get-SecretInput($label) {
  $s = Read-Host $label -AsSecureString
  $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($s)
  try { [Runtime.InteropServices.Marshal]::PtrToStringAuto($b) } finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }
}
function Call-Api($method, $path, $token, $bodyObj) {
  $h = @{}; if ($token) { $h["Authorization"] = "Bearer $token" }
  $b = if ($null -ne $bodyObj) { $bodyObj | ConvertTo-Json -Compress } else { $null }
  try {
    $res = Invoke-RestMethod "$base$path" -Method $method -Headers $h -ContentType "application/json" -Body $b
    Write-Host "200/201 $method $path => $($res | ConvertTo-Json -Compress)"
    return $res
  } catch {
    Write-Host "HTTP $($_.Exception.Response.StatusCode.value__) $method $path => $($_.ErrorDetails.Message)"
    return $null
  }
}

$colPw = Get-SecretInput "Collector password (hidden)"
$stfPw = Get-SecretInput "Staff password (hidden)"
$tCol = (Invoke-RestMethod "$base/api/auth/login" -Method Post -ContentType "application/json" -Body (@{username="collector1";password=$colPw}|ConvertTo-Json)).data.token
$tCry = (Invoke-RestMethod "$base/api/auth/login" -Method Post -ContentType "application/json" -Body (@{username="staff_crybaby";password=$stfPw}|ConvertTo-Json)).data.token
$tLab = (Invoke-RestMethod "$base/api/auth/login" -Method Post -ContentType "application/json" -Body (@{username="staff_labubu";password=$stfPw}|ConvertTo-Json)).data.token

Write-Host "`n--- 1. Empty Queue (expect 404 EMPTY_QUEUE) ---"
Call-Api Post "/api/staff/call-next" $tLab @{ seriesId = $LAB } | Out-Null

Write-Host "`n--- 2. Join CRY + Call Next + Retry while Busy (expect 409 STAFF_BUSY) ---"
$tkt = (Call-Api Post "/api/tickets/join" $tCol @{ seriesId = $CRY }).data.ticketId
Call-Api Post "/api/staff/call-next" $tCry @{ seriesId = $CRY } | Out-Null
Call-Api Post "/api/staff/call-next" $tCry @{ seriesId = $CRY } | Out-Null

Write-Host "`n--- 3. Invalid Transition CALLED -> COMPLETED (expect 400 INVALID_STATE_TRANSITION) ---"
Call-Api Post "/api/staff/tickets/$tkt/complete" $tCry @{} | Out-Null

Write-Host "`n--- 4. Cleanup (Start -> Complete + Logout) ---"
Call-Api Post "/api/staff/tickets/$tkt/start-unboxing" $tCry @{} | Out-Null
Call-Api Post "/api/staff/tickets/$tkt/complete" $tCry @{} | Out-Null
foreach ($t in @($tCol,$tCry,$tLab)) { Invoke-RestMethod "$base/api/auth/logout" -Method Post -Headers @{Authorization="Bearer $t"} -ContentType "application/json" -Body '{}' | Out-Null }
Write-Host "Cleanup complete (sessions revoked)."
```

### 4.2 Helper สำหรับ `UAT-06` (`#47` Missing Password `400` + Anti-Enumeration `401` + Logout Revocation `401`)
```powershell
$base = "https://popqueue-5now4hkvsa-as.a.run.app"
Write-Host "--- 1. Issue #47 Re-test (expect 400 VALIDATION_ERROR) ---"
foreach ($b in @('{"username":"collector1"}', '{"username":"collector4","password":""}')) {
  try { Invoke-RestMethod "$base/api/auth/login" -Method Post -ContentType 'application/json' -Body $b | Out-Null }
  catch { Write-Host "$b => HTTP $($_.Exception.Response.StatusCode.value__) $($_.ErrorDetails.Message)" }
}
Write-Host "`n--- 2. Uniform 401 Anti-Enumeration (expect 401 INVALID_CREDENTIALS) ---"
foreach ($b in @('{"username":"collector3","password":"wrong_password_123"}', '{"username":"nobody_uat_999","password":"wrong_password_123"}')) {
  try { Invoke-RestMethod "$base/api/auth/login" -Method Post -ContentType 'application/json' -Body $b | Out-Null }
  catch { Write-Host "$b => HTTP $($_.Exception.Response.StatusCode.value__) $($_.ErrorDetails.Message)" }
}
Write-Host "`n--- 3. Unauthenticated Protected Call (expect 401 UNAUTHENTICATED) ---"
try { Invoke-RestMethod "$base/api/staff/analytics" -Method Get | Out-Null }
catch { Write-Host "GET /api/staff/analytics (no token) => HTTP $($_.Exception.Response.StatusCode.value__) $($_.ErrorDetails.Message)" }
```

### 4.3 Helper สำหรับ `UAT-07` (`403 FORBIDDEN_OWNERSHIP`, `FORBIDDEN_SERIES`, `FORBIDDEN_NOT_HANDLER` โดย `staff_crybaby2`, `400`/`404`)
```powershell
$base = "https://popqueue-5now4hkvsa-as.a.run.app"
$CRY = "c15d6745-97aa-4784-a38a-da06c09817be"
function Get-SecretInput($label) {
  $s = Read-Host $label -AsSecureString
  $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($s)
  try { [Runtime.InteropServices.Marshal]::PtrToStringAuto($b) } finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }
}
function Call-Api($method, $path, $token, $bodyObj) {
  $h = @{}; if ($token) { $h["Authorization"] = "Bearer $token" }
  $b = if ($null -ne $bodyObj) { $bodyObj | ConvertTo-Json -Compress } else { $null }
  try {
    $res = Invoke-RestMethod "$base$path" -Method $method -Headers $h -ContentType "application/json" -Body $b
    Write-Host "200/201 $method $path => $($res | ConvertTo-Json -Compress)"
    return $res
  } catch {
    Write-Host "HTTP $($_.Exception.Response.StatusCode.value__) $method $path => $($_.ErrorDetails.Message)"
    return $null
  }
}

$colPw = Get-SecretInput "Collector password (hidden)"
$stfPw = Get-SecretInput "Staff password (hidden)"
$tC3 = (Invoke-RestMethod "$base/api/auth/login" -Method Post -ContentType "application/json" -Body (@{username="collector3";password=$colPw}|ConvertTo-Json)).data.token
$tC4 = (Invoke-RestMethod "$base/api/auth/login" -Method Post -ContentType "application/json" -Body (@{username="collector4";password=$colPw}|ConvertTo-Json)).data.token
$tS1 = (Invoke-RestMethod "$base/api/auth/login" -Method Post -ContentType "application/json" -Body (@{username="staff_crybaby";password=$stfPw}|ConvertTo-Json)).data.token
$tS2 = (Invoke-RestMethod "$base/api/auth/login" -Method Post -ContentType "application/json" -Body (@{username="staff_crybaby2";password=$stfPw}|ConvertTo-Json)).data.token
$tSL = (Invoke-RestMethod "$base/api/auth/login" -Method Post -ContentType "application/json" -Body (@{username="staff_labubu";password=$stfPw}|ConvertTo-Json)).data.token

$tkt = (Call-Api Post "/api/tickets/join" $tC3 @{ seriesId = $CRY }).data.ticketId
Write-Host "`n--- 1. Cross-User Ownership (expect 403 FORBIDDEN_OWNERSHIP) ---"
Call-Api Get "/api/tickets/$tkt" $tC4 $null | Out-Null

Write-Host "`n--- 2. Cross-Series Staff Guard (expect 403 FORBIDDEN_SERIES) ---"
Call-Api Post "/api/staff/call-next" $tSL @{ seriesId = $CRY } | Out-Null

Write-Host "`n--- 3. Handler-Exclusive Guard by staff_crybaby2 (expect 403 FORBIDDEN_NOT_HANDLER) ---"
Call-Api Post "/api/staff/call-next" $tS1 @{ seriesId = $CRY } | Out-Null
Call-Api Post "/api/staff/tickets/$tkt/start-unboxing" $tS2 @{} | Out-Null

Write-Host "`n--- 4. Bad UUID (400) & Non-Existent UUID (404) ---"
Call-Api Get "/api/tickets/not-a-uuid" $tC3 $null | Out-Null
Call-Api Get "/api/tickets/00000000-0000-4000-8000-000000000000" $tC3 $null | Out-Null

Write-Host "`n--- 5. Cleanup (Start -> Complete + Logout) ---"
Call-Api Post "/api/staff/tickets/$tkt/start-unboxing" $tS1 @{} | Out-Null
Call-Api Post "/api/staff/tickets/$tkt/complete" $tS1 @{} | Out-Null
foreach ($t in @($tC3,$tC4,$tS1,$tS2,$tSL)) { Invoke-RestMethod "$base/api/auth/logout" -Method Post -Headers @{Authorization="Bearer $t"} -ContentType "application/json" -Body '{}' | Out-Null }
Write-Host "Cleanup complete (sessions revoked)."
```

### 4.4 Helper สำหรับ `UAT-14` (`F-08` Analytics Validation `400` & Role/Series `403`)
```powershell
$base = "https://popqueue-5now4hkvsa-as.a.run.app"
$CRY = "c15d6745-97aa-4784-a38a-da06c09817be"
function Get-SecretInput($label) {
  $s = Read-Host $label -AsSecureString
  $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($s)
  try { [Runtime.InteropServices.Marshal]::PtrToStringAuto($b) } finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }
}
$colPw = Get-SecretInput "Collector password (hidden)"
$stfPw = Get-SecretInput "Staff password (hidden)"
$tCol = (Invoke-RestMethod "$base/api/auth/login" -Method Post -ContentType "application/json" -Body (@{username="collector1";password=$colPw}|ConvertTo-Json)).data.token
$tLab = (Invoke-RestMethod "$base/api/auth/login" -Method Post -ContentType "application/json" -Body (@{username="staff_labubu";password=$stfPw}|ConvertTo-Json)).data.token

foreach ($case in @(
  @{ name="Bad calendar date (expect 400)"; url="/api/staff/analytics?date=2026-02-31"; tok=$tLab },
  @{ name="Collector role (expect 403 FORBIDDEN_ROLE)"; url="/api/staff/analytics"; tok=$tCol },
  @{ name="Unassigned seriesId CRY by staff_labubu (expect 403 FORBIDDEN_SERIES)"; url="/api/staff/analytics?seriesId=$CRY"; tok=$tLab }
)) {
  try { Invoke-RestMethod "$base$($case.url)" -Headers @{Authorization="Bearer $($case.tok)"} | Out-Null }
  catch { Write-Host "$($case.name) => HTTP $($_.Exception.Response.StatusCode.value__) $($_.ErrorDetails.Message)" }
}
foreach ($t in @($tCol,$tLab)) { Invoke-RestMethod "$base/api/auth/logout" -Method Post -Headers @{Authorization="Bearer $t"} -ContentType "application/json" -Body '{}' | Out-Null }
```

### 4.5 Helper สำหรับ `UAT-15` (**รันเป็นเคสสุดท้ายเท่านั้น!** — `429 RATE_LIMIT_EXCEEDED` + `Retry-After` + Exemptions `200`)
```powershell
$base = "https://popqueue-5now4hkvsa-as.a.run.app"
for ($i = 1; $i -le 12; $i++) {
  try {
    Invoke-WebRequest "$base/api/auth/login" -Method Post -ContentType 'application/json' -Body '{}' -UseBasicParsing | Out-Null
  } catch {
    $resp = $_.Exception.Response
    $code = [int]$resp.StatusCode
    $retry = $resp.Headers['Retry-After']
    $reader = New-Object System.IO.StreamReader($resp.GetResponseStream())
    $body = $reader.ReadToEnd()
    Write-Host "Attempt $i => HTTP $code | Retry-After: $retry | $body"
    if ($code -eq 429) { break }
  }
}
Write-Host "`n--- Exempt Endpoints Immediately After 429 (all must return HTTP 200) ---"
foreach ($ep in @('/api/health', '/api/v1/health', '/api/ready', '/api/public/queue-board')) {
  $r = Invoke-WebRequest "$base$ep" -UseBasicParsing
  Write-Host "GET $ep => HTTP $($r.StatusCode)"
}
```

---

## 5. วิธีส่งผลลัพธ์กลับให้ทีม BFteam (How to Submit UAT Results)

รบกวนผู้ทดสอบตอบกลับเป็น **Comment ใน PR นี้โดยตรง** (หรือใน [Issue #84](https://github.com/apfirst13/PopQueue_BFteam/issues/84)) โดยก๊อป Template ด้านล่างไปเติมผลและลากวาง (drag-and-drop) ภาพแคปประกอบได้เลยครับ *(ห้ามใส่รหัสผ่านหรือ JWT token)*:

```markdown
## Independent UAT Sign-Off Report — PopQueue `v1.0.0-rc1` (`84016cc`)

- **Independent Tester(s):** <ชื่อ-นามสกุล> (`@<github-handle>`) — <ชื่อทีม>
- **Test Date & Time (ICT):** `2026-12-12 HH:MM – HH:MM ICT`
- **Verified Live URL:** `https://popqueue-5now4hkvsa-as.a.run.app`
- **Verified `/api/health` Commit & UI Footer:** `84016cc82efcb4652ef0e941bdaf25a0948a3d8e` / `PopQueue v1.0.0-final • Commit: 84016cc`
- **Overall Verdict:** `ACCEPT` / `ACCEPT WITH MINOR NOTES` / `REJECT`

### 1. Test Case Execution Table
| Case ID | Verdict (`PASS`/`FAIL`) | Observed Actual Result (สั้นๆ ชัดเจน) | Evidence / Screenshot |
| :---: | :---: | :--- | :--- |
| `UAT-01` | | | |
| `UAT-02` | | | |
| `UAT-03` | | | |
| `UAT-04-v2` | | | |
| `UAT-05` | | | |
| `UAT-06` | | | |
| `UAT-07` | | | |
| `UAT-08` | | | |
| `UAT-09` | | | |
| `UAT-10` | | | |
| `UAT-11` | | | |
| `UAT-12` | | | |
| `UAT-13` | | | |
| `UAT-14` | | *(ระบุยอดก่อน → หลัง เช่น totalTickets 5 → 6)* | |
| `UAT-15` | | *(ระบุ Attempt ที่ได้ 429, ค่า Retry-After, และ /health /board 200)* | |

### 2. Defects / Observations Found (ถ้าไม่มีเขียน `None`)
- **Defect / Note #1:** *(Severity: Blocker/Major/Minor | Affected Case | Steps to Reproduce | Expected vs Actual)*

### 3. Post-UAT Queue Cleanup & Security Check
- [ ] Confirmed `/api/public/queue-board` shows `CRY` & `LAB` open (`isActive: true`) and `waitingCount: 0`
- [ ] Confirmed NO passwords or JWT tokens appear in this comment or attached screenshots
```

### เช็กลิสต์ภาพแคปที่ขอให้แนบใน Comment (5–8 ภาพ)
1. **`UAT-01`:** หน้า `/login` หรือ `/series` เห็น Footer **`PopQueue v1.0.0-final • Commit: 84016cc`**
2. **`UAT-04-v2`:** หน้า `/my-ticket` ถือ 2 ซีรีส์ (`CRY` + `LAB`) พร้อมกัน และข้อความ `409 DUPLICATE_ACTIVE_QUEUE`
3. **`UAT-10`:** Modal ยกเลิกคิว (`F-05`) หรือเลขคิวใหม่หลัง Re-join
4. **`UAT-11`:** หน้า `/my-ticket` หลังกด F5 เห็นเวลา countdown ไม่รีเซ็ตกลับ `02:00` (`LIM-01` fixed) + ปุ่ม/ผล Mark No-Show (`F-06`)
5. **`UAT-12`:** หน้า `/board` แบบไม่ล็อกอิน (Zero PII) + หน้าจอ `1920×1080` หรือ `375×667` (`UAT-09`)
6. **`UAT-13`:** สวิตช์ปิดซีรีส์ `CRY` (`F-09`) + ป้าย `"ปิดรับคิวใหม่"` บน `/board`
7. **`UAT-14`:** แท็บ **Analytics (`F-08`)** ใน `/staff/counter` แสดงการ์ด KPI ประจำวัน
8. **`UAT-15`:** ผลรัน Terminal เห็น `HTTP 429 RATE_LIMIT_EXCEEDED` + `Retry-After` และ `/api/health`, `/api/ready`, `/api/public/queue-board` คืน `HTTP 200`
