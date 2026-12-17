# MySanta

Next.js (App Router) · TypeScript · Tailwind CSS · Firebase · BOG Payments

## ლოკალურად გაშვება
```bash
npm install
cp .env.example .env.local   # შეავსე მნიშვნელობები
npm run typecheck && npm run build
npm run dev
```

## 1. Firebase (უფასო Spark გეგმა)
1. console.firebase.google.com → ახალი პროექტი.
2. Firestore Database → Create (Standard edition, production mode).
3. Project settings → Service accounts → Generate new private key. JSON-იდან:
   `project_id` → `FIREBASE_PROJECT_ID`, `client_email` → `FIREBASE_CLIENT_EMAIL`, `private_key` → `FIREBASE_PRIVATE_KEY`.
4. Firestore → Rules → ჩასვი `firestore.rules` და Publish.

Storage და Authentication არ არის საჭირო. ფოტოები ბრაუზერში იკუმშება (700 KB-მდე) და ინახება
Firestore-ში: `orders/{id}/photos`. შეკვეთის `photoUrls` ველის ბმულით ფოტო პირდაპირ იხსნება.
ბმული საიდუმლოა, არავის გაუზიარო. უფასო ადგილი 1 GiB-ია, ამიტომ შესრულებული შეკვეთების
`photos` ქვეკოლექცია პერიოდულად წაშალე.

> Vercel-ის უფასო Hobby გეგმა კომერციულ გამოყენებას (გადახდების მიღებას) არ უშვებს.
> გაყიდვის დაწყებამდე საჭიროა Pro ან სხვა ჰოსტინგი.

## 2. Vercel Environment Variables
1. კოდი ატვირთე GitHub-ზე (`.env.local` არ ატვირთო).
2. vercel.com → Add New → Project → აირჩიე რეპოზიტორია. პროექტის სახელი: `mysanta`.
3. Settings → Environment Variables. დაამატე `.env.example`-ის ყველა ცვლადი
   (შეგიძლია მთელი `.env` ტექსტი ერთად ჩასვა პირველივე Key ველში).
4. გარემო: Production. `BOG_CLIENT_SECRET`, `PHOTO_LINK_SECRET` და `FIREBASE_PRIVATE_KEY` მონიშნე Sensitive-ად.
5. `FIREBASE_PRIVATE_KEY` Vercel-ში ჩასვი **ბრჭყალების გარეშე**.
6. ცვლილების შემდეგ აუცილებლად: Deployments → Redeploy (`NEXT_PUBLIC_*` build-ის დროს იწერება).

## 3. საქართველოს ბანკი
- `client_id` / `client_secret` გაიცემა ბიზნესის ონლაინ გადახდებზე რეგისტრაციისას.
- `BOG_PUBLIC_KEY` დააკოპირე Callback-ის დოკუმენტაციიდან. ცარიელი თუ დარჩა, ხელმოწერა არ მოწმდება
  (სტატუსი მაინც ბანკის API-დან გადამოწმდება).
- Apple Pay / Google Pay ჩართული უნდა იყოს ანგარიშზე. თუ არ არის, `src/lib/bog.ts`-ში
  შეცვალე `payment_method` სია.

## გაშვებამდე შესამოწმებელი
- [ ] `public/demo-santa.mp4` და `public/gift-box.jpg`
- [ ] `NEXT_PUBLIC_WHATSAPP_NUMBER` (ცარიელზე WhatsApp ღილაკი არ ჩანს)
- [ ] ერთი რეალური გადახდა: Firestore-ში სტატუსი უნდა გახდეს `PAID`, შემდეგ თანხა დააბრუნე
- [ ] კონფიდენციალურობის პოლიტიკა, წესები და თანხის დაბრუნების პირობები

## შეკვეთების ნახვა
Firebase Console → Firestore → `orders`. სტატუსები: `PENDING_PAYMENT`, `PAID`, `FAILED`, `REFUNDED`.
თუ `payment.needsReview` არის `true`, შეკვეთა ხელით გადაამოწმე.

## მეილი და კაბინეტი
1. emailjs.com → **Email Services → Add New Service** (Gmail და ა.შ.) → დააკოპირე **Service ID**.
2. **Email Templates → Create**: Subject `{{child_name}}-ის სანტას ვიდეო მზადაა`, To Email `{{to_email}}`,
   Content → Code Editor-ში ჩასვი `docs/emailjs-template.html`. დააკოპირე **Template ID**.
3. **Account → General** → Public Key; **Account → API keys** → Private Key.
4. **Account → Security** → ჩართე „Allow EmailJS API for non-browser applications“ (სერვერიდან გაგზავნა სხვანაირად არ მუშაობს).
5. ჩაწერე `EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID`, `EMAILJS_PUBLIC_KEY`, `EMAILJS_PRIVATE_KEY`.
6. ადმინ პანელში შეკვეთაზე: ჩასვი ვიდეოს ბმული → „ბმულის შენახვა“ → „დადასტურება და მეილის გაგზავნა“.
7. კლიენტი შედის `/account/login`-ზე ელფოსტითა და კოდით.

Google Drive-ის ფაილს აყენებ წვდომაზე „ყველა, ვისაც აქვს ბმული“.

## სატესტო გადახდა (ბანკამდე)

`.env.local`-ში დაამატე `TEST_PAYMENTS=true`. შეკვეთის გაგზავნისას ბანკის ნაცვლად გაიხსნება `/order/test-pay`,
სადაც ირჩევ „გადახდა წარმატებით“ ან „უარყოფა“. ადმინში ასეთ შეკვეთას აქვს TEST ნიშანი.
**რეალურ გაყიდვებამდე ამოიღე `TEST_PAYMENTS` (Vercel-შიც), თორემ ნებისმიერს შეეძლება უფასოდ „გადახდა“.**

`TEST_EMAILS=true` — „დადასტურებაზე“ მეილი რეალურად არ იგზავნება, კლიენტის კოდი ადმინში შეკვეთის ბარათზე ჩანს (TEST ნიშნით).
ამ კოდით `/account/login`-ზე შეგიძლია კაბინეტის გასინჯვა. გაყიდვებამდე წაშალე `TEST_EMAILS` (Vercel-შიც).
