*In the event of any discrepancy between this English translation and the Thai version, the Thai version prevails.*

## 1. Data Controller and Contact

[Full Name], acting as an individual, contact address [Contact Address] ("we", "us"), provides CosQueue. This Policy explains how we collect, use, and disclose personal data. Contact us regarding personal data at [contact@mail.cosqueue.com](mailto:contact@mail.cosqueue.com) [and Data Protection Officer (DPO), if applicable: Name/Email].

## 2. Our Role in Handling Data

- **Shop and shop-admin account data:** We are the "data controller" deciding what is collected and how it is used.
<!-- changed from Notion: removed applicant data controller role; CosQueue has no in-app sign-up form and collects no applicant data -->
- **Shop customer data entered by a shop** (such as customer names and shipping/return dates): the shop is the data controller; we act solely as a "data processor" following the shop's instructions. The shop is responsible for its lawful basis and informing its customers (see Terms of Service Section 4).

<!-- changed from Notion: removed sign-up form exception for public visitors -->
Public visitors do not need an account and do not need to provide personal data to us.

**Publicly displayed data:** Shop pages and the marketplace display the shop name, the shop's Facebook link, costume photos and details, availability status, booked date ranges, and **customer names for active and upcoming bookings** as entered by the shop. Booking labels, prices, and other internal fields are not shown publicly. If you are a customer and want your name hidden or removed, please contact the shop or email us at [contact@mail.cosqueue.com](mailto:contact@mail.cosqueue.com).

## 3. Data We Collect

<!-- changed from Notion: removed applicant request row; onboarding happens via Facebook/Instagram DM and operator invite -->
| Category | Examples | Source |
| --- | --- | --- |
| Account data | Email, name, password (stored hashed, never plaintext), email verification status, password setup/reset tokens (auto-expiring) | Provided by shop admin / system-generated |
| Session data | Timestamp, IP address, and browser/device type used at sign-in | Collected automatically |
| Shop data | Shop name, URL slug, Facebook link, color palette, default cleaning buffer days, email notification and language preferences | Provided by shop admin |
| Costume content | Name, photos (resized/converted with GPS/camera EXIF metadata stripped), description, size, gender, categories | Uploaded by shop admin |
| Booking/queue data | Customer name, booking label, price, shipping/return dates | Entered by shop admin on behalf of the shop |
| Terms acceptance record | Timestamp and version of Terms/Privacy Policy accepted | Collected automatically on first sign-in |
| Technical data | Request ID, HTTP method and sanitized path (tokens stripped), status code, response time, error logs | Collected automatically |

We do not intentionally collect sensitive personal data (such as national ID numbers, health data, or religion); users must not enter such data. Our infrastructure providers (Section 5) may log visitor IP addresses under their own systems.

## 4. Purposes and Lawful Bases

<!-- changed from Notion: removed sign-up request review purpose row -->
| Purpose | Lawful Basis (Thai PDPA Section 24) |
| --- | --- |
| Create and maintain accounts, provide queue and costume scheduling, send password setup/reset links, and display public shop pages | Performance of a contract (Terms of Service) |
| Send account emails (email verification/change, password-changed notices) and optional daily shipping summaries | Performance of a contract |
| Record Terms acceptance as evidence | Legitimate interests |
| Maintain security, prevent abuse, and troubleshoot the Service | Legitimate interests |
| Comply with laws and lawful government orders | Legal obligation |

We do not sell personal data and do not use it for third-party advertising. We do not currently send marketing messages; if we do in the future, we will ask for your consent first.

## 5. Who We Share Data With

We use third-party infrastructure providers to operate the Service: ⚠️ Cloudflare (web app and site hosting, image storage and delivery, DNS, and forwarding email for [contact@mail.cosqueue.com](mailto:contact@mail.cosqueue.com), plus [cookieless landing page analytics once enabled]), Render (backend API server), Resend (transactional email delivery, including daily shipping summaries containing customer names and booking labels), and [Database Provider]. These providers process data on our instructions and must protect it. We may disclose data to government authorities when required by law.

## 6. Cross-Border Data Transfers

The providers above may store data on servers outside Thailand. We select providers with appropriate data protection safeguards as required by the PDPA.

## 7. How Long We Keep Data

<!-- changed from Notion: removed 30-day sign-up request deletion; no applicant data is collected -->
- Account data, shop data, costume content, booking data, and terms acceptance records: kept while the account is active, and deleted upon verified account-deletion request (within [30] days, including uploaded images).
<!-- changed from Notion: F9 — clarify Better Auth 7-day sessions are rolling (refreshed daily on activity) -->
- Sign-in sessions and tokens: kept for their configured lifetime (default [7]-day rolling sessions, refreshed daily on activity) and purged automatically by a daily cleanup job.
- Daily shipping email delivery logs: [90] days.
- Hosting provider system logs and backups: per provider retention cycles, not exceeding [__] days ⚠️ verify actual Render and database provider retention periods before filling.
- Copies of deleted images may remain briefly in CDN caches until expiry.

We may retain data longer where required by law or to resolve disputes.

## 8. Cookies and Browser Storage

<!-- changed from Notion: F9 — add cosq:pendingEmail localStorage key (1-hour TTL during email change) -->
The app uses essential authentication cookies (session cookie and short-lived session cache cookie) and stores preferences in your browser: language, color theme, shipping-alert read state, dismissed hints, and a temporary pending email address during email change (`cosq:pendingEmail`, 1-hour TTL). These values are not sent to third parties and are not used for tracking or advertising. The app currently uses no analytics. ⚠️ The landing page may use Cloudflare Web Analytics, which Cloudflare states is cookieless [applicable only once enabled and verified]. If we add analytics or advertising tools in the future, we will notify you and obtain consent first.

## 9. Your Rights

You have the right to access and obtain a copy of your data, request correction, deletion or destruction, restriction of processing, objection, data portability, and withdrawal of consent. Send requests to [contact@mail.cosqueue.com](mailto:contact@mail.cosqueue.com) (for account deletion, email from your registered address). We will respond within [30] days, or explain our reasons if we cannot fulfill the request.

If you are a shop's customer and your information appears in a shop's booking queue, please contact that shop first; we will assist the shop in fulfilling your request.

You also have the right to lodge a complaint with the Personal Data Protection Committee (PDPC) of Thailand if you believe we have violated the PDPA.

## 10. Security

We apply reasonable safeguards including HTTPS encryption, hashed passwords, secure session cookies, rate limiting, least-privilege access control, and per-shop data isolation. No system is completely secure. If a personal data breach poses a risk to your rights, we will notify the PDPC within 72 hours of becoming aware as required by law, and notify affected individuals when the risk is high.

## 11. Children's Data

The Service is not designed for individuals under 18. If we learn we have collected a child's personal data without parental/guardian consent, we will delete it.

## 12. Changes to This Policy

We may update this Policy. For material changes, we will notify account holders by email or in-app notice at least [30] days in advance and ask them to accept the new version on sign-in.

## 13. Contact Us

[Full Name] · [contact@mail.cosqueue.com](mailto:contact@mail.cosqueue.com) · [Contact Address]
