# ReLife Viva / Demo Script

## 1. Introduction

"My project is ReLife - Repair or Replace? It is a full-stack electronics lifecycle management platform. It helps users decide whether to repair, replace or recycle a device while also maintaining device, warranty and repair records."

## 2. Landing page

Open `http://localhost:4000`.

Explain:

- Forest-green and lime visual identity
- Responsive landing page
- Fourteen lifecycle tools
- Transparent decision positioning
- Clear demo labels

## 3. Account

Open the Account page.

Register a new account and explain:

- Password hashing
- JWT authentication
- Protected SQLite records
- Account profile

## 4. Repair vs Replace

Open `/decision`.

Enter:

- Category: Smartphone
- Purchase price: ₹35,000
- Replacement price: ₹42,000
- Repair cost: ₹8,500
- Device age: 2 years
- Resale value: ₹10,000
- Remaining life: 3 years
- Severity: Moderate
- Warranty: Active
- Previous repairs: 0

Explain:

- Repair cost percentage
- Replacement comparison
- Net cost per remaining year
- Transparent rules-based recommendation
- It is not a validated AI model

## 5. Health checker

Open `/health`.

Complete the questionnaire and explain that the result is an indication, not direct hardware diagnostics.

## 6. Digital device profile

Open `/devices`.

- Add a device
- Add repair history
- Explain persistent SQLite storage

## 7. Warranty and reminders

Open `/warranty` and `/reminders`.

Demonstrate:

- Warranty months and calculated expiry
- Maintenance task and due date
- Notification readiness

## 8. E-waste pickup

Open `/ewaste`.

Submit a demo pickup request and explain that actual collection requires a recycling partner.

## 9. Savings and rewards

Open `/savings` and `/rewards`.

Explain:

- Savings come from saved records
- Reward data is demonstration data
- No false real-world reward claim

## 10. Business and partner dashboards

Open `/business` and `/partner`.

Explain that these are role-oriented demo dashboards. Real jobs, inventory and collections require partner integration.

## 11. Future scope

Mention future integrations:

- Google Maps / Places
- Live AI API
- Email or push notifications
- Payment gateway
- Reward partner
- Recycling partner
- PostgreSQL deployment
- Admin verification system

## 12. Conclusion

"ReLife is a complete functional MVP with authentication, persistent records, transparent lifecycle calculations, responsive dashboards and integration-ready external-service adapters."
