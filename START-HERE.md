# Orbit · VS Code mein start karo

## 1. Pehle project kholo

1. Purana server chal raha hai toh uske terminal mein **Ctrl+C** dabao. ZIP par right-click karke **Extract All** select karo. Naye folder mein extract karo aur purana folder backup ke liye rakho.
   - Agar purane Orbit mein account banaya tha, pehli baar start karne se pehle uski `orbit.db` file copy karke naye folder mein `server.js` ke paas paste karo. Agar wahan pehle se database hai toh overwrite mat karo.
   - Agar pehli baar Orbit chala rahe ho, database automatically banega.
2. VS Code mein **File → Open Folder** par click karo. Andar wala `CodeAlpha_Orbit` folder select karo jisme `package.json`, `server.js`, `database.js` aur `public` ek saath dikh rahe hain.
3. Windows mein `Start-Orbit.cmd` par double-click kar sakte ho. Ye zaroori packages check karega aur server start karega. Pehli baar internet chahiye. Agar manually chalana hai toh VS Code mein **Terminal → New Terminal** kholo. PowerShell mein har command alag run karo.

```powershell
node -v
npm.cmd install
node server.js
```

Pehli command se Node ka version dikhega. Doosri se project ke packages install honge. Install khatam hone ke baad hi teesri command chalao.

4. Jab terminal mein **Orbit running at http://127.0.0.1:3001** dikhe, tab [Orbit kholo](http://127.0.0.1:3001/). Terminal chalta rehne do. Live Server ki zarurat nahi hai.

## 2. Pehla account banao

Agar purana account copy kiya hai toh **Sign in** karo. Naye account ke liye **Join Orbit** par click karo. Apna display name, ek unique username jaise `aditya_demo` aur kam se kam 8 characters ka demo password daalo. Phir **Create account** select karo.

Login ke liye username aur password chahiye. Sample profiles sirf feed dikhane ke liye hain.

## 3. Task 2 check karo

1. **My profile → Edit profile** mein bio aur photo add karo. **Save changes** dabao.
2. **New post** mein likho “My first post on Orbit! #WebDev”. Photo optional hai. **Publish post** par click karo.
3. **People** mein Mira Rao search karo aur **Follow** dabao. Home kholo. **Following** tab mein uski post dikhegi.
4. Heart par click karke like karo. Dobara click karne se like hat jayega. Comment icon kholo, reply likho aur send button dabao.
5. Bookmark icon press karo aur **Bookmarks** mein wahi post check karo.
6. Kisi profile par **Following** button dabane se unfollow ho jayega. Home par **Following** tab ka kaam sirf posts filter karna hai.
7. Sign out karke dobara sign in karo. Apni post aur saved items verify karo.

### Naye features try karo

- Fresh setup mein **People** par 59 demo profiles dikhenge. Apna account banane par count badhega.
- **Explore** mein 40 photos ka grid hai. Kisi photo par click karke uski post kholo. Home feed mein photo double-tap karke like karo.
- **Hashtags** mein `Travel` search karo aur **#Travel** select karo. Nayi post likhte waqt `#` type karke suggestions dekho.
- **Home → Add story** se photo chuno aur **Share story** dabao. Uploaded story 24 ghante baad expire hogi. Demo highlights hamesha available rahenge.
- **Activity** se apni post ke likes, comments aur followers check karo. Mobile par extra options **More** mein milenge.

### Do users ki demo

Ek normal Chrome window mein apne account se post karo. Incognito mein wahi address kholo aur doosra account banao. Pehle account ko follow karke uski post par comment karo. Pehli window mein feed refresh karo.

## 4. Project ka code samjho

- Browser mein **Publish post** dabane par `public/app.js` tumhara text aur optional photo `POST /api/posts` ko bhejti hai.
- `server.js` session se author ki ID leta hai, input check karta hai aur SQLite mein post save karta hai.
- `database.js` pehli baar tables banati hai. Same user ek post ko do baar like nahi kar sakta, kyunki likes table mein user aur post ka combination unique hai.
- Browser `GET /api/feed` se fresh data mangta hai aur nayi post screen par dikhata hai.

## 5. Agar error aaye

| Error | Kya karna hai |
| --- | --- |
| Cannot find module | Jis folder mein `package.json` hai, wahin `npm.cmd install` run karo. |
| ENOENT package.json | VS Code mein ek level andar wala project folder kholo. |
| EADDRINUSE | Purane Orbit terminal mein Ctrl+C dabao. Ya PowerShell mein `$env:PORT = "3002"` chala kar `node server.js` run karo aur port 3002 kholo. |
| Photo upload error | JPG, PNG ya WebP file choose karo. Size 3 MB tak rakho. |
| Feed unavailable | Check karo ki `node server.js` chal raha hai aur browser mein port 3001 wala address open hai. |

Tests ke liye doosre terminal mein `npm.cmd test` run karo. GitHub ke liye repository ka naam `CodeAlpha_Orbit` rakh sakte ho. `orbit.db`, `.env` aur `node_modules` upload mat karna.
