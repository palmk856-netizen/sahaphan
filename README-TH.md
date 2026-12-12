# เว็บไซต์ SAHAPHAN

เว็บรายชื่อสมาชิกสไตล์ดำ/เทา พร้อมหน้าแอดมินสำหรับเพิ่ม แก้ไข และลบสมาชิก

## ต้องเตรียม
- บัญชี Supabase สำหรับฐานข้อมูลและล็อกอินแอดมิน
- บัญชี Vercel สำหรับนำเว็บขึ้นออนไลน์

## 1. ตั้งค่าฐานข้อมูล
1. เข้า https://supabase.com แล้วสร้างโปรเจกต์ใหม่
2. ไปที่ SQL Editor แล้ววางเนื้อหาไฟล์ `supabase-setup.sql` จากนั้นกด Run
3. ไปที่ Project Settings > API แล้วคัดลอก Project URL และ anon/publishable key
4. เปิด `src.js` แล้วแทนค่า `SUPABASE_URL` และ `SUPABASE_ANON_KEY` ด้วยค่าจากโปรเจกต์ของคุณ
5. ไปที่ Authentication > Providers > Email แล้วเปิด Email provider
6. สมัครแอดมินคนแรกผ่านหน้า Authentication > Users (หรือใช้หน้าเว็บหลัง deploy หากเพิ่มหน้าสมัครในภายหลัง)
7. คัดลอก UUID ของผู้ใช้แอดมิน แล้วกลับไป SQL Editor รันคำสั่งตามตัวอย่างท้ายไฟล์ `supabase-setup.sql`

## 2. เปิดทดสอบ
ติดตั้ง Node.js บนคอมพิวเตอร์ แล้วเปิดโฟลเดอร์นี้ใน Terminal:
```bash
npm install
npm run dev
```
เปิด URL ที่ Vite แสดง

## 3. นำขึ้น Vercel
1. อัปโหลดโฟลเดอร์นี้ขึ้น GitHub repository
2. เข้า https://vercel.com แล้วเลือก Add New > Project
3. Import repository ที่อัปโหลด
4. กด Deploy (Framework Preset: Vite)

## หมายเหตุ
- รูปสมาชิกใช้ลิงก์รูปภาพ URL ที่เปิดดูได้สาธารณะ
- ห้ามนำ Supabase `service_role` key มาใส่ในเว็บเด็ดขาด ใช้เฉพาะ anon/publishable key
- การเพิ่ม/แก้ไข/ลบจะทำได้เฉพาะบัญชีที่ UUID ถูกเพิ่มไว้ในตาราง `admins`
- ชื่อโดเมน `sahaphan.vercel.app` ต้องยังว่างและเลือกใช้ได้ใน Vercel; ชื่อโดเมนไม่ได้ถูกจองให้อัตโนมัติ
