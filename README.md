# Ons Potje

Het gedeelde budget van Jaimy & Manouk: vaste lasten, spaardoelen en uitgaven, realtime gedeeld via Firebase.
Gebouwd met Vite, React, TypeScript, Tailwind CSS en Firebase (Auth, Firestore, Hosting).

## 1. Firebase-project aanmaken

1. Ga naar <https://console.firebase.google.com> en klik op **Project toevoegen**.
2. Voeg in het project een **web-app** toe (het `</>`-icoon). Kopieer de configuratiegegevens die je te zien krijgt.
3. Ga naar **Build → Firestore Database** en klik op **Database maken** (productiemodus, kies een locatie in Europa, bijv. `eur3`).

## 2. Inloggen met e-mail/wachtwoord aanzetten

1. Ga naar **Build → Authentication → Aan de slag**.
2. Zet onder **Sign-in method** de provider **E-mail/wachtwoord** aan.
3. Optioneel: zet onder **Templates** de taal op Nederlands voor de “wachtwoord vergeten”-mail.

## 3. De twee gebruikers toevoegen

Er is bewust geen registratiepagina. Voeg de accounts zelf toe:

1. **Authentication → Users → Gebruiker toevoegen**.
2. Maak een account voor Jaimy en een voor Manouk (e-mail + wachtwoord).

## 4. E-mailadressen invullen

Vervang de placeholders op **twee** plekken door de echte e-mailadressen (in kleine letters):

- `src/config.ts` → `JAIMY_EMAIL` en `MANOUK_EMAIL`
- `firestore.rules` → `'JAIMY_EMAIL'` en `'MANOUK_EMAIL'`

Alleen deze twee adressen kunnen data lezen en schrijven; al het andere wordt door Firestore geweigerd.

## 5. `.env` vullen

```bash
cp .env.example .env
```

Vul in `.env` de waarden uit stap 1 in (`VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, enz.).

## 6. Lokaal draaien

```bash
npm install
npm run dev
```

Open de link die verschijnt (meestal <http://localhost:5173>) en log in. Bij de eerste login wordt het
huishouden `households/ons-potje` automatisch aangemaakt. Vul daarna bij **Instellingen** jullie inkomen in.

> Tip: draai `npm run dev -- --host` om de app vanaf je telefoon op hetzelfde wifi-netwerk te testen.

## 7. Deployen

```bash
npm install -g firebase-tools
firebase login
firebase use --add          # kies je Firebase-project
npm run build
firebase deploy             # zet Hosting én de Firestore-regels live
```

De app staat daarna op `https://<project-id>.web.app`. Voeg dat domein (als het er nog niet staat) toe bij
**Authentication → Settings → Authorized domains**.

## Op je telefoon zetten

- **iPhone (Safari):** deel-knop → **Zet op beginscherm**.
- **Android (Chrome):** menu ⋮ → **App installeren** / **Toevoegen aan startscherm**.

## Structuur

```
src/
  components/   UI-bouwstenen, sheets (formulieren), layout met sidebar en tabbalk
  hooks/        useAuth, useHousehold (alle realtime data), useCollection
  lib/          firebase, db (schrijfacties), calc (pure berekeningen), format, categorieën, foutmeldingen
  pages/        Overzicht, Vaste lasten, Sparen, Uitgaven, Instellingen, Login
scripts/
  gen-icons.mjs genereert de PNG-app-iconen (`npm run icons`)
```
