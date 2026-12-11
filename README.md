# Deep Space Listener (Android)

เว็บแอป `www/index.html` ถูกห่อด้วย Capacitor แล้วให้ GitHub Actions build เป็น **release APK** ให้เอง
ไม่ต้องติดตั้ง Android Studio และไม่ต้อง commit โฟลเดอร์ `android/`

## ใช้งาน

1. สร้าง repo ใหม่บน GitHub แล้ว push โฟลเดอร์นี้ขึ้นไปทั้งหมด
2. แท็บ **Actions** → **Build Release APK** → **Run workflow**
3. รอประมาณ 5–8 นาที แล้วโหลด APK ที่หัวข้อ **Artifacts** ท้ายหน้ารัน

หรือจะสร้าง Release อัตโนมัติ: `git tag v1.0.0 && git push --tags` ไฟล์ APK จะขึ้นที่หน้า Releases

## ตั้ง signing key ของตัวเอง (แนะนำ)

ถ้าไม่ตั้ง workflow จะสร้างคีย์ชั่วคราวให้ ติดตั้งได้ แต่อัปเดตทับ APK รุ่นก่อนไม่ได้
(ต้องถอนออกก่อน) ถ้าต้องการให้อัปเดตทับได้ ให้สร้างคีย์ครั้งเดียว:

```
keytool -genkeypair -v -keystore release.jks -storetype PKCS12 -alias dsl -keyalg RSA -keysize 2048 -validity 10000
base64 -w0 release.jks   # macOS: base64 -i release.jks
```

แล้วเพิ่ม Secrets ที่ Settings → Secrets and variables → Actions:

| Secret | ค่า |
|---|---|
| `KEYSTORE_BASE64` | ผลลัพธ์จากคำสั่ง base64 |
| `KEYSTORE_PASSWORD` | รหัสผ่าน keystore |
| `KEY_ALIAS` | `dsl` (ตาม -alias) |
| `KEY_PASSWORD` | รหัสผ่านของคีย์ (ว่างได้ถ้าเหมือน keystore) |

**เก็บไฟล์ `release.jks` และรหัสผ่านไว้ให้ดี** ถ้าหายจะอัปเดตแอปเดิมไม่ได้

## ปรับแต่ง

- ชื่อแอป / package id: `capacitor.config.json` (`appName`, `appId`)
- ไอคอน / splash: สร้างจากโลโก้ Deep Space Listener แก้ไฟล์ใน `assets/` (`icon-only.png`, `icon-foreground.png`, `icon-background.png`, `splash.png`)
- โค้ดแอป: `www/index.html`
- ฟอนต์ Chakra Petch / IBM Plex Mono จะถูกดาวน์โหลดมาเก็บในแอปตอน build เพื่อให้ใช้ออฟไลน์ได้
