# 🚀 Funzionalità da Implementare - Prossimamente

## Priorità Alta 🔴

### 1. Owner Portal 👤
Dashboard dedicata ai proprietari di immobili per:
- Visualizzare performance della propria proprietà (occupazione, revenue)
- Report mensili/annuali scaricabili
- Stato manutenzioni e spese
- Calendario prenotazioni in sola lettura
- Documenti contrattuali e fatture
- Messaggi diretti con il property manager
- **Accesso**: URL tipo `/owner/login` con credenziali separate

### 2. Guest CRM Completo 👥
Sistema di gestione ospiti avanzato:
- Profilo dettagliato ospite (preferenze, storico, note)
- Segmentazione ospiti (VIP, repeat, nuovi)
- Automazione email marketing (birthday, anniversario)
- Fidelity program e punti
- Review tracking e risposte automatiche
- Documenti ospite (ID salvati in modo sicuro)
- Guest journey automation (pre-checkin, durante soggiorno, post-checkout)
- **Integrazione**: con comunicazioni esistenti

### 3. Direct Booking Website 🌐
Sito di prenotazione diretto personalizzabile:
- Homepage con gallery proprietà
- Booking engine integrato (senza commissioni OTA)
- Pagamento online (Stripe/PayPal)
- Widget prenotazione da embeddare su siti esterni
- SEO ottimizzato per Google Vacation Rentals
- Multi-lingua (IT, EN, DE, FR)
- Recensioni guest integrate
- Blog per content marketing
- **URL**: `proprieta.tuodominio.com` o `tuodominio.com/proprieta`

---

## Completato ✅

- [x] Calendario Multi-Proprietà con booking 3D
- [x] Drag & Drop prenotazioni
- [x] Check-in Management (Guesty-style)
- [x] Revenue Management con pricing dinamico
- [x] Analytics dashboard con occupancy chart
- [x] Comunicazioni centralizzate
- [x] Task Management

---

## Note Tecniche

### Stack per nuove funzionalità:
- Next.js 16 + App Router
- Prisma ORM (database)
- NextAuth.js (autenticazione multi-ruolo)
- Stripe (pagamenti)
- AWS S3 / Cloudinary (storage file)
- Resend/SendGrid (email)
- WebSockets (real-time notifications)

### Ruoli utente da implementare:
1. **Admin** (noi) - accesso completo
2. **Manager** - gestione giornaliera
3. **Owner** - solo sue proprietà
4. **Guest** - area personale prenotazioni
5. **Cleaner/Maintenance** - solo task assegnati
