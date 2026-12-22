# Glossary of KYC & Payments Terms

Plain-language definitions for identity verification, compliance, and cross-border payments concepts used across okavango. All examples are fictional.

## Identity & Compliance

- **KYC (Know Your Customer):** The process of verifying an individual customer's identity and assessing risk before offering financial services. Further reading: [FATF Recommendations](https://www.fatf-gafi.org/en/publications/Fatfrecommendations/Fatf-recommendations.html).
- **KYB (Know Your Business):** Due diligence performed on a company or legal entity, including checking registration records and identifying beneficial owners. Further reading: [FATF Guidance on Transparency and Beneficial Ownership](https://www.fatf-gafi.org/en/publications/Fatfrecommendations/Guidance-transparency-beneficial-ownership.html).
- **eKYC (Electronic KYC):** Performing customer identity verification digitally using electronic databases, document capture, or biometrics instead of in-person checks. Further reading: [FATF Guidance on Digital Identity](https://www.fatf-gafi.org/en/publications/Fatfrecommendations/Guidance-digital-identity.html).
- **AML (Anti-Money Laundering):** Laws, regulations, and procedures designed to prevent criminals from disguising illegally obtained funds as legitimate income. Further reading: [FATF](https://www.fatf-gafi.org/).
- **CFT (Countering the Financing of Terrorism):** Controls that detect and block funds raised for or directed to terrorist organizations and activities. Further reading: [FATF Terrorist Financing](https://www.fatf-gafi.org/en/topics/terrorist-financing.html).
- **PEP Screening (Politically Exposed Person):** Checking whether a customer holds (or recently held) a prominent public role, or is closely associated with one, because of higher corruption risk. Further reading: [FATF Guidance on PEPs](https://www.fatf-gafi.org/en/publications/Fatfrecommendations/Peps-guidance.html).
- **Sanctions Screening:** Comparing customers, businesses, and payment parties against official government and international watchlists (such as UN Security Council consolidated lists). Further reading: [UN Security Council Consolidated List](https://www.un.org/securitycouncil/content/un-sc-consolidated-list).
- **Liveness Check:** A biometric verification step that confirms a real person is present during capture rather than a photo, video replay, or mask. Further reading: [NIST SP 800-63A](https://pages.nist.gov/800-63-4/sp800-63a.html).
- **Face Match:** Comparing a live selfie or video frame against the portrait on an identity document or authoritative registry to estimate whether they show the same person. Further reading: [NIST Face Recognition Vendor Test](https://www.nist.gov/programs-projects/face-recognition-vendor-test-frvt).

## Regional ID Systems (Current Scope)

- **BVN (Bank Verification Number):** An 11-digit biometric identifier issued across Nigerian banks to link a customer's accounts under one identity (example fake value: `00000000000`). Further reading: [Central Bank of Nigeria — BVN](https://www.cbn.gov.ng/).
- **NIN (National Identification Number):** An 11-digit unique number assigned to Nigerian citizens and legal residents by NIMC (example fake value: `00000000000`). Further reading: [National Identity Management Commission (NIMC)](https://nimc.gov.ng/).

## Payments & Integration

- **Sandbox:** An isolated test environment provided by a verification or payment provider where developers test API integrations with fake data and no real money movement. Further reading: [Central Bank of Nigeria Regulatory Sandbox](https://www.cbn.gov.ng/) / provider API docs.
- **Payment Rail:** The underlying network and rules that move funds between institutions, such as bank instant-payment schemes, card networks, or mobile money systems. Further reading: [Bank for International Settlements — Payment Systems](https://www.bis.org/cpmi/publ/d101.htm).
- **Corridor:** A specific origin-to-destination pair for cross-border payments (for example, Kenya to Nigeria), each with its own currencies, fees, rails, and regulations. Further reading: [World Bank Remittance Prices Worldwide](https://remittanceprices.worldbank.org/).
- **Settlement:** The final transfer of funds that discharges payment obligations between participating financial institutions, distinct from initial authorization or messaging. Further reading: [BIS Principles for Financial Market Infrastructures](https://www.bis.org/cpmi/publ/d101.htm).
- **Mobile Money:** A financial service that stores and transfers value electronically linked to a mobile phone number, widely used alongside or instead of traditional bank accounts. Further reading: [GSMA Mobile Money](https://www.gsma.com/solutions-and-impact/connectivity-for-good/mobile-for-development/mobile-money/).
- **Payout:** An outgoing transfer of funds from a business or platform to a recipient's bank account, wallet, or mobile money account. Further reading: [NIBSS](https://nibss-plc.com.ng/).
- **Webhook:** An HTTP callback that a provider sends to your server to notify you asynchronously when an event occurs (such as a completed payout or verification result). Further reading: [Standard Webhooks Specification](https://www.standardwebhooks.com/).
- **Idempotency:** Designing an API operation so retrying the same request (for example with a unique `Idempotency-Key` header) produces the same outcome without duplicating charges or payouts. Further reading: [RFC 9110 — Idempotent Methods](https://www.rfc-editor.org/rfc/rfc9110#section-9.2.2).
- **Reconciliation:** Matching your internal ledger records against provider statements and settlement reports to detect missing, delayed, or duplicated transactions. Further reading: [BIS Payment Systems](https://www.bis.org/cpmi/publ/d101.htm).
- **Chargeback:** A reversal of a card or payment transaction initiated through the payer's bank or network after a dispute or unauthorized claim. Further reading: [Mastercard / Visa / network dispute documentation](https://www.bis.org/cpmi/publ/d101.htm).
