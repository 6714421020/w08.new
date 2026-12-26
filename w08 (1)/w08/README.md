# W08 — Project Management API

โปรเจกต์ Next.js + TypeScript + MySQL สำหรับงาน W08 ตามฐานข้อมูล `projectdb` ที่ผู้ใช้แนบมา ประกอบด้วย API เพิ่มข้อมูล Tools, Student, Lecturer, Project และ API แสดงรายการ Project พร้อมข้อมูลที่สัมพันธ์กัน รวมถึงหน้า Dashboard สำหรับทดลองกรอกข้อมูลและดูผลลัพธ์บนเว็บ

## 1. API ที่จัดทำ

| Method | Endpoint | การทำงาน |
|---|---|---|
| POST | `/api/tools` | เพิ่มข้อมูลตาราง `tools` |
| POST | `/api/students` | เพิ่มข้อมูลตาราง `student` |
| POST | `/api/lecturers` | เพิ่มข้อมูลตาราง `lecturer` |
| POST | `/api/projects` | เพิ่มข้อมูลตาราง `project` และตารางเชื่อมโยง (ถ้าส่งรหัสมา) |
| GET | `/api/projects` | แสดงรายการ Project พร้อมสถานะ ประเภท อาจารย์ นักศึกษา และ Tools |

## 2. โครงสร้างโฟลเดอร์

```text
w08/
├── database/
│   ├── projectdb_fixed.sql
│   └── sample_data.sql
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── tools/route.ts
│   │   │   ├── students/route.ts
│   │   │   ├── lecturers/route.ts
│   │   │   └── projects/route.ts
│   │   ├── preview/page.tsx
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/Dashboard.tsx
│   └── lib/
│       ├── api.ts
│       └── db.ts
├── .env.example
├── package.json
├── tsconfig.json
└── README.md
```

## 3. เตรียมฐานข้อมูลด้วย XAMPP

1. เปิด XAMPP Control Panel แล้วกด **Start** ที่ MySQL (หากต้องการเปิด phpMyAdmin ผ่าน XAMPP ให้ Start Apache ด้วย)
2. เปิด `http://localhost/phpmyadmin`
3. สร้างฐานข้อมูลชื่อ `projectdb` หรือเลือกฐานข้อมูลเดิม
4. สำหรับฐานข้อมูลใหม่ ให้ Import ไฟล์ `database/projectdb_fixed.sql`
5. หากต้องการให้มีข้อมูลตัวอย่างเพื่อเห็นผลบนหน้าจอ ให้ Import `database/sample_data.sql` ต่อจากไฟล์แรก (ไฟล์นี้สร้าง/ปรับปรุง Project ID 1 และ Student ID 67001 ควรใช้กับฐานข้อมูลทดลองหรือสำรองข้อมูลก่อน)

### การแก้ไข SQL ต้นฉบับ

ในไฟล์ SQL ที่แนบมา ตาราง `project` ประกาศคอลัมน์สถานะเป็น `prj_stt_id` แต่คำสั่ง Foreign Key ตอนท้ายอ้างชื่อ `prj_pst_id` ซึ่งไม่มีอยู่จริง ไฟล์ `projectdb_fixed.sql` ในโฟลเดอร์นี้แก้ Foreign Key ให้ใช้ `prj_stt_id` แล้ว ดังนั้นให้ใช้ไฟล์ที่แก้แล้วเมื่อติดตั้งฐานข้อมูลใหม่

ถ้าเคย Import SQL เดิมไปแล้วและมีตารางอยู่ อย่า Import ไฟล์ที่แก้แล้วซ้ำทั้งไฟล์ ให้ตรวจดู Foreign Key ของตาราง `project` และปรับเฉพาะ constraint ที่ผิดแทน

## 4. ติดตั้งและเชื่อมต่อ MySQL

ติดตั้ง Node.js และ pnpm ก่อน จากนั้นเปิด Terminal ใน VS Code ที่โฟลเดอร์ `w08` แล้วสั่ง:

```bash
pnpm install
```

คัดลอกไฟล์ `.env.example` เป็น `.env.local` แล้วตั้งค่าตาม MySQL ของเครื่องคุณ (XAMPP ค่าเริ่มต้นมักใช้ user `root` และรหัสผ่านว่าง):

```env
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=projectdb
```

เริ่ม Next.js:

```bash
pnpm dev
```

เปิดหน้าเว็บจริงที่ `http://localhost:3000`

## 5. ภาพตัวอย่างหน้าจอ

ไฟล์ภาพประกอบอยู่ในโฟลเดอร์ `screenshots/` ได้แก่ `w08-dashboard.png` (หน้า Dashboard ที่มีฟอร์มและตาราง Project) และ `w08-project-api-result.png` (ตัวอย่าง JSON จาก `GET /api/projects`) ภาพเหล่านี้เป็นภาพตัวอย่างที่ใช้ข้อมูลจำลองเพื่อแสดงรูปแบบผลลัพธ์ ไม่ใช่ภาพการเชื่อมต่อฐานข้อมูลจริงจากเครื่องของผู้ใช้

## 6. ทดลองใช้งานผ่านหน้าจอ

หน้าแรกมีแบบฟอร์ม 4 ส่วน ได้แก่ Tools, Student, Lecturer และ Project เมื่อกด “บันทึกข้อมูล” หน้าเว็บจะส่ง JSON ไปยัง API ที่เกี่ยวข้อง เมื่อเพิ่ม Project สำเร็จ ระบบจะเรียก `GET /api/projects` เพื่อรีเฟรชตารางผลลัพธ์โดยอัตโนมัติ

หน้าแรกเป็นข้อมูลจริงที่อ่านจาก MySQL ส่วน `http://localhost:3000/preview` เป็นหน้าสาธิตที่ใส่ข้อมูลตัวอย่างไว้เพื่อดูหน้าตาผลลัพธ์ โดยไม่เขียนข้อมูลลงฐานข้อมูล

## 7. ทดสอบ API ด้วยตัวเอง

ใช้ Postman หรือ Thunder Client เลือก Body เป็น `raw` และ `JSON`

### เพิ่ม Tools — POST `/api/tools`

```json
{ "tls_name": "Visual Studio Code" }
```

### เพิ่ม Student — POST `/api/students`

`std_id` ต้องระบุเองเพราะตาราง student ไม่ได้ตั้ง AUTO_INCREMENT ส่วน `std_ttl_id` และ `std_prg_id` ต้องเป็นรหัสที่มีอยู่จริง หรือส่ง `null`

```json
{
  "std_id": 67002,
  "std_sid": "6700223456",
  "std_fname": "สมหญิง",
  "std_lname": "รักเรียน",
  "std_ttl_id": 3,
  "std_prg_id": 1
}
```

### เพิ่ม Lecturer — POST `/api/lecturers`

```json
{
  "lct_fname": "สมศักดิ์",
  "lct_lname": "ใจดี",
  "lct_ttl_id": 7
}
```

### เพิ่ม Project — POST `/api/projects`

รหัสสถานะ ประเภท อาจารย์ นักศึกษา และ Tools ต้องมีอยู่จริงในตารางที่เกี่ยวข้อง สามารถส่ง arrays ของรหัสสำหรับความสัมพันธ์ได้

```json
{
  "prj_name_th": "ระบบจัดการโครงงานนักศึกษา",
  "prj_name_en": "Student Project Management System",
  "prj_stt_id": 8,
  "prj_ppt_id": 1,
  "prj_lct_id": 1,
  "studentIds": [67001],
  "lecturerIds": [2],
  "toolIds": [8, 16]
}
```

### แสดง Project — GET `/api/projects`

เปิด `http://localhost:3000/api/projects` ในเบราว์เซอร์เพื่อดูผลลัพธ์ JSON หรือดูในตารางบนหน้า Dashboard

## 8. ข้อควรทราบ

- API ใช้ Prepared Statements สำหรับค่าที่นำไปใช้ใน SQL
- การเพิ่ม Project และข้อมูลเชื่อมโยงทำใน Transaction หากส่วนใดผิดพลาดจะยกเลิกชุดการบันทึก
- การเพิ่มข้อมูลที่ใช้ Foreign Key ต้องมีรหัสอ้างอิงอยู่ก่อน
- `GET /api/projects` จะแสดง `count: 0` และ `data: []` เมื่อยังไม่มี Project ซึ่งเป็นผลลัพธ์ปกติ
- ข้อมูลในหน้า `/preview` เป็นข้อมูลจำลองเพื่อแสดงหน้าตาเท่านั้น ไม่ใช่ผลการเชื่อมต่อฐานข้อมูลจริง
