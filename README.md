# OM: Operation Manali 2027

Snowy Himalayan trip tracker for 9 friends — real-time payments, expenses, and packing checklist powered by Firebase.

## Run locally
```bash
npm install
npm run dev      # local dev server
npm run build    # production build in dist/
```

## Deploy
Push to GitHub and import in Vercel (framework preset: Vite). Add the `VITE_FIREBASE_*` environment variables in Vercel Project Settings -> Environment Variables.

## Connect Firebase for real-time sharing
1. Copy `.env.example` to `.env.local`.
2. In Firebase Console -> Project Settings -> General -> Your apps -> Web app, copy your config values into `.env.local`.
3. Add `VITE_FIREBASE_DATABASE_URL` if you created a **Realtime Database** (otherwise **Cloud Firestore** is used automatically).
4. Set your database rules appropriately for your group and restart the dev server.

## Members & Logins
| Member | Role | Username | Password |
| --- | --- | --- | --- |
| Marudhu | Admin | `marudhu` (or `admin`) | `Marudhu27` |
| Lakshath | Traveler | `lakshath` | `Lakshath27` |
| Sherley | Traveler | `sherley` | `sherley27` |
| Sathya | Traveler | `sathya` | `sathya27` |
| Janarthanaan | Traveler | `janarthanaan` | `janarthanaan27` |
| Ari | Traveler | `ari` | `ari27` |
| Kingsly | Traveler | `kingsly` | `kingsly27` |
| Mathan | Traveler | `mathan` | `mathan27` |
| Elavarasan | Traveler | `elavarasan` | `elavarasan27` |

## Notes
- Without `.env.local`, the app runs in **local mode** (browser `localStorage`).
- Passwords and admin roles are checked in the browser only (this is a friendly trip tracker, not bank-grade auth).
- In `src/config/tripConfig.js`, set `SAMPLE_DATA = false` and click **Reset demo data** once in Admin to start from zero.
