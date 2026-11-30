# Commercial Publishing & Iterative Tuning Roadmap

แผนการทำงานสำหรับการปรับจูนเกมอย่างต่อเนื่อง และเตรียมความพร้อมเพื่อ **ส่งตัวแทนจำหน่าย (Publisher Pitch)** หรือ **จัดจำหน่ายเอง (Self-Publishing บน Steam / itch.io)**

---

## 1. Workflow สำหรับการ "ค่อยๆ ปรับจูน" (Iterative Game Feel Tuning)

1. กดปุ่ม **`F2`** (หรือปุ่ม **Tune [F2]** มุมขวาบน) ระหว่างเล่นเกม เพื่อเปิด **Live Balance Tuner**:
   - ปรับ `Move Speed`, `Gravity`, `Roll i-frames`, `Stamina Regen`, `Sword/Spell Damage`, `Enemy Speed` และ `Game Speed (Slow-Mo)` แบบเรียลไทม์
   - เปิด **Show Hitboxes** เพื่อตรวจระยะดาบ ระยะ Parry และ Hitbox ศัตรูแบบเฟรมต่อเฟรม
   - กด **Copy JSON** เพื่อนำค่าที่ลงตัวแล้วไปอัปเดตลง [src/data/playerConfig.ts](../src/data/playerConfig.ts) และ [src/data/tuningConfig.ts](../src/data/tuningConfig.ts)
2. กด **`F3`** เพื่อตรวจดู **Adaptive Boss AI Telemetry** ว่าบอสจับทางสไตล์การเล่นของผู้เล่นได้แม่นยำและยุติธรรมหรือไม่
3. รัน `npm test` ทุกครั้งหลังแก้ระบบต่อสู้ เพื่อให้มั่นใจว่า i-frames, Parry, Soul Drop/Recovery และ Adaptive AI ไม่พัง

---

## 2. เส้นทาง A: เตรียมตัวส่งตัวแทนจำหน่าย (Publisher Pitch Readiness)

ผู้จัดจำหน่ายเกมอินดี้ (เช่น Hooded Horse, Team17, Kepler, Neon Doctrine, Raw Fury ฯลฯ) มักพิจารณาจาก **Vertical Slice ที่เล่นแล้วรู้สึก "ใช่" ภายใน 10-15 นาทีแรก**:

- [ ] **Polished Vertical Slice (ความยาว 15-25 นาที)**:
  - มี 1-2 Biome เชื่อมต่อกัน, ศัตรู 4-5 ชนิด, และ Boss 1-2 ตัวที่มีเอกลักษณ์ชัดเจน
  - อัปเกรดงานภาพจากรูปทรงเรขาคณิตเป็น **Sprite Sheet / Spine 2D / Custom Shader Lighting** + เอฟเฟกต์ Impact & Hitstop ที่หนักแน่น
  - เพิ่มดนตรีประกอบ (Dynamic Boss Theme Phase I / Phase II) และ SFX ระดับ Studio
- [ ] **Pitch Deck (10-12 สไลด์)**:
  - Hook 1 ประโยค ("2D Side-Scrolling Sword & Magic Soulslike with Adaptive Boss AI")
  - GIF/วิดีโอเกมเพลย์จริง (Parry, Spell-weaving, Boss Phase II)
  - จุดขายที่ต่างจากคู่แข่ง (Adaptive Boss AI + คอมโบดาบสลับเวท)
  - Budget, ทีมงาน/AI Workflow, Milestone รายไตรมาส และ Target Release Window
- [ ] **Playtest Telemetry**: ใช้ระบบ Telemetry ที่มีอยู่เก็บอัตราชนะ/แพ้ต่อบอส เพื่อพิสูจน์ว่าความยากสมดุลและสนุก

---

## 3. เส้นทาง B: จัดจำหน่ายเอง (Self-Publishing on Steam & itch.io)

### Steam (PC / Steam Deck)
- **Steam Direct**: สมัคร Steamworks และชำระค่า App ID (`$100` ต่อเกม — คืนเงินเมื่อยอดขายถึง `$1,000`)
- **Electron + Steamworks**:
  - เชื่อม `steamworks.js` เข้ากับ [electron/main.cjs](../electron/main.cjs) เพื่อรองรับ **Steam Achievements**, **Steam Cloud Saves**, และ **Steam Input (Controller/Steam Deck)**
  - แพ็กตัวติดตั้ง Windows ผ่าน `npm run pc:build` (ตั้งค่าไว้แล้วใน [electron-builder.yml](../electron-builder.yml))
- **Steam Next Fest Strategy**:
  - เปิดหน้า Steam Store + Trailer ล่วงหน้า 3-6 เดือนก่อนปล่อย
  - ปล่อย **Free Demo** (ด่าน 1 + Boss Vaelor) เข้าร่วม Steam Next Fest เพื่อเก็บ **Wishlist** ให้มากที่สุดก่อนวันขายจริง
- **Asset & Compliance**:
  - Steam Capsules (Header, Small, Main, Vertical, Library Hero), Screenshots 1920x1080 อย่างน้อย 5 ภาพ
  - รองรับภาษา **English + ไทย** (วางโครงสร้างไว้แล้วใน [src/data/locale.ts](../src/data/locale.ts)) และขยายเพิ่ม ญี่ปุ่น/จีน/สเปน
  - จัดเรตติ้ง IARC / อายุผู้เล่น และทดสอบบน Steam Deck (60 FPS, Gamepad UI prompts)

### itch.io (Early Playtest & Direct Sales)
- ใช้ `butler push release/win-unpacked user/emberfall-souls:windows` เพื่ออัปเดต Build ให้ผู้ทดสอบสาย Soulslike ลองเล่นและเก็บ Feedback ก่อนเข้า Steam
