# ReLife Viva Questions and Answers

## 1. What is ReLife?

ReLife is a full-stack electronics lifecycle management MVP that helps users compare repair, replacement and recycling options.

## 2. What is the central feature?

The Smart Repair vs Replace Decision Engine. It uses entered costs and conditions to calculate a transparent recommendation.

## 3. Is it AI?

The core decision engine is not AI. It is rules-based and not a validated AI model. The troubleshooting assistant is also structured demo logic unless a real AI API key is configured.

## 4. Why is SQLite used?

SQLite is reliable and simple for a local mini-project. It requires no separate database server.

## 5. How are passwords secured?

Passwords are hashed with bcrypt before storage and are never stored as plain text.

## 6. How is authentication implemented?

The server issues JWT tokens after login or registration. Protected routes verify the Bearer token and filter database results by user ID.

## 7. How does private data stay separate?

Every private record includes `user_id`, and API queries filter records with the authenticated user ID.

## 8. How is repair cost percentage calculated?

Repair cost divided by replacement price, multiplied by 100.

## 9. How is net cost per year calculated?

`(repair cost - resale value) / expected remaining useful life`.

## 10. What does “Consider repair” mean?

The rules-based result is uncertain, so a repair inspection or more evidence may be needed.

## 11. Are repair shops real?

No. They are clearly labelled sample listings because no live Maps or Places API is connected.

## 12. Is e-waste collection confirmed?

No. It is a locally saved request. A recycling partner API is required for real pickup confirmation.

## 13. Why are some dashboards demo-only?

Business and partner operations need real user roles and partner systems that are outside the scope of a credential-free local MVP.

## 14. How are uploaded files validated?

Multer restricts MIME types to JPG, PNG, WEBP and PDF and limits file size to 5 MB.

## 15. What external integrations are supported?

The application has status and fallback scaffolding for AI, Maps, email, payments and recycling partners.

## 16. Is the application responsive?

Yes. It contains desktop and mobile CSS layouts.

## 17. What improvements would you propose?

Live integrations, PostgreSQL, role-based access, cloud deployment, automated tests, notifications, and verified provider onboarding.
