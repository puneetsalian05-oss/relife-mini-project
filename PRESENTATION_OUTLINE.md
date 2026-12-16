# ReLife Presentation Outline

## Slide 1 - Title

- ReLife — Repair or Replace?
- Full-stack Electronics Lifecycle Management MVP
- Student name
- College and department
- Project guide

## Slide 2 - Problem

- Avoidable electronics replacement
- Hidden repair costs
- Limited warranty awareness
- Electronic waste

## Slide 3 - Objectives

- Transparent repair/replacement comparison
- Persistent device records
- Warranty and maintenance tracking
- Responsible recycling requests
- Reduced electronic waste

## Slide 4 - Features

Use two columns:

1. Smart Health Checker
2. Demo Troubleshooting Assistant
3. Repair vs Replace Engine
4. Price Estimator
5. Repair Shop Search
6. Provider Network
7. Warranty Tracker
8. Digital Profiles
9. E-waste Booking
10. Rewards
11. Maintenance Reminders
12. Savings
13. Business Dashboard
14. Partner Dashboard

## Slide 5 - System architecture

Browser → Express API → SQLite database.

Add JWT authentication and protected routes.

## Slide 6 - Database

Show tables:

- users
- devices
- decisions
- warranties
- repair_history
- reminders
- ewaste_bookings
- rewards
- attachments

## Slide 7 - Decision engine

Show formula concepts:

- Repair/replacement percentage
- Net cost per remaining year
- Age and warranty adjustments
- Fault severity
- Previous repairs

State that it is rules-based and not validated AI.

## Slide 8 - Security

- bcrypt password hashing
- JWT session tokens
- Prepared SQLite statements
- Per-user record filtering
- Upload validation
- Secret and database exclusions

## Slide 9 - Screenshots

Include:

- Landing page
- Decision Engine
- Device profile
- Warranty tracker
- Savings dashboard
- Business dashboard

## Slide 10 - Demo and limitations

Clearly list:

- Demo AI
- Sample shop listings
- Demo rewards
- Demo partner dashboards
- No real pickup confirmation
- No real payments

## Slide 11 - Results

Functional authentication, records, calculations, dashboards and uploads were implemented and tested locally.

## Slide 12 - Future scope

- Live AI
- Google Maps
- Payment gateway
- Email/push notifications
- Recycling partner integration
- PostgreSQL/cloud deployment

## Slide 13 - Conclusion

Summarize the sustainability mission and the working MVP.
