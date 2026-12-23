# Providers

KYC/ID verification and payment/payout providers we can actually test
against for free, per country (#13). For each provider: countries covered,
ID types or rails supported, sandbox/test mode, signup requirements, and
whether a solo developer (not a registered company) can get sandbox keys.
Official provider docs only. A listing is not a recommendation.

## Nigeria (`ng`)

Nigeria slice of the providers research (#13), contributed in parallel with
@k3lick, who is coordinating the other countries so this file stays consistent.
In alphabetical order. A listing is not a recommendation.

"Solo-dev sandbox" means: can a developer **without** a CAC-registered company
get sandbox/test keys and start testing, based on the provider's documented
signup/activation sequence? Live access is a separate, stricter gate — see the
signup/live column. No provider below uses the words "solo developer" in its
docs; conclusions rest on the documented sequence, and silent cases are marked
as not confirmed.

### KYC / ID verification providers

| Provider | Countries covered | Nigeria ID types covered | Sandbox? | Solo-dev sandbox (no CAC)? | Signup / live gate | Docs |
| --- | --- | --- | --- | --- | --- | --- |
| Dojah | Country-specific checks for NG, GH, KE, UG, ZA, AO, ZM, ZW, CA, GB; document analysis in 200 countries | NIN, BVN (incl. selfie checks), phone number; dashboard guide also lists driver's licence, voter's card, passport and TIN, but these are absent from the API coverage table — channel availability to confirm. vNIN supported per provider guide, absent from coverage table | Yes — `sandbox.dojah.io` vs live `api.dojah.io`, mock data, never charges wallet, published test values | **Yes, explicit:** "Every new account starts in sandbox… You only need to complete compliance to run live verifications" | Free account; live compliance for Nigeria needs RC number verified against CAC, CAC certificate, MEMART, status report, utility bill, director's BVN + government ID, signed MSA | [Country coverage](https://docs.dojah.io/get-started/country-coverage); [Sandbox & test data](https://docs.dojah.io/api-reference/get-started/sandbox-test-data); [Compliance](https://docs.dojah.io/dashboard-guide/getting-started/compliance) |
| Mono (Lookup) | Nigeria only — "currently available to registered businesses in Nigeria" | NIN and vNIN, BVN (via NIBSS iGree consent), driver's licence, international passport, TIN, phone-number NIN lookup, account-number validation, credit history. PVC/VIN not found in official docs | Yes generally — same endpoints, test keys decide environment, sandbox calls free; new apps get test keys by default | **No explicit solo path; docs conflict.** Lookup requires a registered business and sales/account-manager enablement; activation guide says account must be activated (RC number + registration documents) "before you can make any API calls". Whether Lookup sandbox works pre-activation is not stated | Business activation: owner BVN + OTP, proof of address, ID, RC number, legal name/address, certificate of business name and post-incorporation documents; review 24–48 working hours | [Lookup overview](https://docs.mono.co/docs/lookup/overview); [Environments](https://docs.mono.co/docs/environments); [Activate your business in Nigeria](https://support.mono.co/en/articles/7339291-how-to-activate-your-business-in-nigeria) |
| Prembly (IdentityPass) | ID checks for NG, KE, GH, CI, ZA, TR, TZ, UG, ZM, plus ID/phone lookups in 25 further countries | BVN, NIN, passport, driver's licence, voter's card, phone number; NIN-with-TIN lookup added 30 Nov 2026. Standalone vNIN lookup not in current KYC table — unconfirmed | Yes — same base URL/endpoints as live; sandbox secret keys (`test_sk_…`) return fixed sample responses, never charged | **Yes, explicit:** sandbox table lists organisation verification "Not needed" (live: "Required"); until verified, live keys are refused with `403` | Dashboard account, keys under Developers/API integrations; what organisation verification requires for live is not specified in docs checked | [KYC guide](https://docs.prembly.com/guides/products/verification/kyc); [Sandbox](https://docs.prembly.com/api-reference/sandbox) |
| Smile ID | Onboarding/compliance in 52 African countries; document verification in 220 countries | "Up to 5 ID numbers, including NIN, BVN, phone number, voter's ID number and more" — the full list is not enumerated officially; documents incl. passports and driver's licences. vNIN and Tax ID/TIN not confirmed on official pages checked | Yes — `testapi.smileidentity.com` fully isolated from production, own keys, test identities only (no real PII) | **Not confirmed — official docs silent.** Signup asks for an organisation name; no official page states whether sandbox keys issue before business verification | Team account signup (name, email, phone, organisation); "Production access must be enabled for your account" — enablement requirements not documented | [Nigeria](https://smile.id/countries/nigeria); [Environments](https://docs.usesmileid.com/api-reference/environments.md) |
| VerifyMe / QoreID | Nigeria and Kenya confirmed from current endpoint docs; Ghana announced at 2022 launch but no current Ghana endpoint page found — unconfirmed | NIN, NIN by phone number, vNIN, BVN (Boolean/Basic/Premium, via NIBSS iGree consent), driver's licence, voter's card, TIN, CAC; passport in face-match/liveness and product codes, plain passport lookup row absent from availability table | Yes — test environment with unlimited test wallet, separate test/live keys per collection | **Yes for testing, explicit:** "You can test out the collection without having this [organization] information, but you can't go live until you have completed the organization details" | Account → collection/workflow → subscribe to API services; what "organization details" require for live (CAC?) not specified in docs checked | [Service availability](https://docs.qoreid.com/docs/our-service-availability); [vNIN](https://docs.qoreid.com/docs/vnin); [Account setup](https://docs.qoreid.com/docs/getting-started-account-setup) |
| Youverify | KYC endpoints for NG, ZA, KE, GH, CI plus global ID validation; document capture in 119 countries/territories | BVN (incl. premium), NIN, driver's licence, phone number, NIN-by-phone, individual Tax ID, bank account verification; onboarding guide also lists passport and PVC, absent from coverage table — inconsistency to confirm. vNIN not found | Yes — isolated `api.sandbox.youverify.co`, synthetic data, never billed, published synthetic test IDs | **Yes, explicit:** free workspace signup with email confirmation gives sandbox key; "Until you activate, you can keep testing in the sandbox" | Live business activation needs business name, registration number (RC or BN), TIN, incorporation documents, director/UBO ID documents, wallet funding, compliance review | [Coverage](https://doc.youverify.co/resources/coverage); [Quickstart](https://doc.youverify.co/get-started/quickstart); [Activate business account](https://doc.youverify.co/how-to/activate-business-account) |

### Payment / payout providers

Rails below are what each provider documents for Nigeria. Bank-transfer and
virtual-account products move money account-to-account over Nigeria's instant
payment infrastructure; providers rarely name NIP in their own docs, so the
NIP claim itself is sourced in `countries/ng/README.md` section 3, not
attributed to each provider here.

| Provider | Countries covered | Nigeria rails | Sandbox / test mode? | Solo-dev sandbox (no CAC)? | Signup / live gate | Docs |
| --- | --- | --- | --- | --- | --- | --- |
| Bachs | Nigeria confirmed; collection also in GHS/KES/TZS/UGX/RWF/MWK/ZMW/XAF/XOF mobile money and USD/GBP/EUR/CAD/AUD cards. Merchant-domicile list not found in docs checked | NGN card, NGN bank transfer, Pay with OPay, permanent NGN virtual account (representative BVN required); payouts to Nigerian bank accounts. USSD/QR not listed | Yes — separate sandbox with own base URL/keys; build end-to-end before verification, "going live is a key swap" | **Yes** — sandbox usable before verification; live also has an individual (non-registered) path | Verification for individuals and registered businesses: product description/website, government ID + selfie (Nigeria also BVN + NIN), withdrawal bank account matching identity; registered businesses add registration documents | [Sandbox](https://docs.bachs.io/integrate/sandbox); [Go live](https://docs.bachs.io/go-live); [Payment method support](https://docs.bachs.io/guides/payments/payment-method-support) |
| Flutterwave | Help Centre lists NG, GH, KE, ZA, UG, TZ, UK, US and Europe; some help pages list more — coverage is product-dependent | Card, USSD, bank transfer, bank account/direct debit, internet banking, NQR, eNaira, OPay; static and dynamic virtual accounts (NGN/GHS); payouts to Nigerian bank accounts and 30+ countries | Yes — account includes a free test environment simulating payments and payouts with mock data | **Yes** — testing is separated from KYC: "Live payments stay disabled until you complete KYC" | Live in Nigeria: Starter (unregistered) needs website/social page, residential address proof, owner BVN + NIN; sole proprietorship/LLC add CAC documents | [Quickstart](https://developer.flutterwave.com/docs/quickstart); [Payment methods](https://developer.flutterwave.com/docs/collections-inflow/payment-methods); [Nigeria onboarding requirements](https://flutterwave.com/eu/support/my-account/onboarding-requirements-for-using-flutterwave-in-nigeria) |
| Monnify (Moniepoint) | No non-Nigeria merchant country documented in official pages reviewed; docs are Nigeria/NGN-centred (USD card collection for enabled merchants) | Account transfer via dynamic virtual account, reserved (persistent) virtual account (customer BVN or NIN mandatory), card (Mastercard/Visa/Verve), USSD, phone number, direct debit; disbursements/payouts to Nigerian bank accounts (not enabled by default — request + IP whitelisting). QR not listed | Yes — separate sandbox host/keys/contract code, test cards and bank simulator | **Probably, not explicit for sandbox.** "Starter Businesses: No CAC? No problem" is documented for accepting payments, but no official page expressly states sandbox keys need no KYC | Starter: personal bank account matching BVN/ID name, ownership structure "Individual"; registered businesses add TIN, CAC documents, directors' BVN/NIN/ID | [Payment methods](https://developers.monnify.com/docs/collections/payment-methods); [Test cards](https://developers.monnify.com/docs/test-cards); [Starter businesses](https://support.monnify.com/topics/intro-to-monnify-236/what-is-monnify-477) |
| OPay (Checkout) | Official docs reviewed are Nigeria/NGN-centred; no merchant-country list confirmed | Bank transfer, bank account, bank USSD, bank card, OPay wallet incl. QR generation. Dedicated/dynamic virtual accounts and payout-to-bank API not documented in pages reviewed | Yes — registration gives a test account with provided credentials; sandbox staging environment with test cards/accounts | **Yes** — registration form allows merchant type "Individual" with no CAC field listed; production is via contacting the OPay team | Live requirements (CAC/BVN/bank) for the gateway not documented in pages reviewed | [Getting started](https://documentation.opaycheckout.com/getting-started.html); [End-to-end testing](https://documentation.opaycheckout.com/end-to-end-testing.html) |
| PalmPay | Product/currency list includes NG (NGN), GH, TZ, KE, ZA, PK; not a clear merchant-domicile list | Virtual accounts (customer BVN validated before generation), pay with bank transfer, pay with PalmPay wallet, payment links. Card, USSD, QR and payout-to-bank API not confirmed in official pages reviewed | Sandbox host and test-key module exist, **but** product access requires contacting BD and completing merchant registration/product application | **Not documented** — no official statement that an unregistered solo developer can self-serve sandbox keys | Merchant registration + product application via BD; specific CAC/BVN/bank requirements not found in docs reviewed | [Pay-in products](https://docs-daily.palmpay.com/en/pay-in.html); [Virtual account instructions](https://docs.palmpay.com/en/value-added-services-virtual-account-va-instruction) |
| Paystack | Developer docs: Nigeria, Ghana, South Africa, Kenya, Côte d'Ivoire (support index also lists Egypt for registered businesses — re-confirm) | Card, dedicated virtual accounts, pay with transfer, bank accounts, USSD, direct debit, Apple Pay; payouts/transfers to Nigerian bank accounts — **but Transfers is only for registered businesses**, so Starter merchants cannot use live payouts. QR for Nigeria: official pages conflict — do not claim without confirmation | Yes — "You'll be in test mode once you create your Paystack Business account" | **Yes** — test mode on signup; live collections also possible unregistered via Starter | Starter (Nigeria): government ID, BVN, personal bank account, owner info with matching names. Registered: CAC documents by type, TIN, proof of address, director BVN consent via NIBSS iGree | [Payment channels](https://paystack.com/docs/v2/payments/channels); [Test mode / activation](https://support.paystack.com/en/articles/2125506); [Compliance requirements](https://support.paystack.com/en/articles/2123970) |
| Squad (HabariPay / GTBank) | Docs centre on Nigeria; no merchant-country list beyond Nigeria found | Card, transfer, USSD, bank debit via payment modal; virtual accounts (dedicated GTBank/NUBAN; dynamic virtual accounts restricted to selected businesses on request), payment links, direct debit mandates; Transfer API payouts to Nigerian beneficiaries. QR not listed | Yes — separate sandbox account, keys from merchant settings (API & Webhook tab) | **Yes** — "No documents are required to create your Squad account"; usable even if not a registered business (virtual account/USSD/settlement need KYC) | KYC: BVN and/or NIN, CAC documents only if registered; settlement bank account added during KYC | [Docs](https://docs.squadco.com/); [Virtual accounts](https://docs.squadco.com/Virtual-accounts/virtual-account/); [FAQ](https://squadco.com/support/faq/?category=GUAWF) |

### Notes

- **Sandbox ≠ live.** For KYC providers, sandbox responses are mock/sample
  data; live registry checks (NIN/BVN etc.) always sit behind business
  verification/KYB with the provider. There is no anonymous self-serve live
  access to Nigerian registry data in any provider above.
- **BVN consent.** BVN data access is consent-gated (NIBSS iGree layer,
  referenced by Mono and QoreID above; Paystack also uses iGree for director
  BVN consent). Adapters must model consent, not just number lookup.
- **Unregistered ≠ unlimited.** Payment providers with Starter/individual
  paths (Paystack, Flutterwave, Monnify, Squad, Bachs) still require BVN/NIN
  and a matching personal bank account for live collections, and some features
  stay registered-business-only (e.g. Paystack Transfers).
- **Coverage claims change.** Provider country/ID-type lists are
  documentation claims checked 23 Dec 2026; re-verify at integration time.
  Internal inconsistencies found during research are flagged in the tables
  rather than smoothed over.

### Open questions

- Smile ID: exact Nigeria ID-number list (the unnamed fifth type; vNIN?
  Tax ID?), and whether sandbox keys issue before business verification.
- Mono Lookup: can a developer-type account test Lookup in sandbox before
  business activation, or is activation (RC number) required for any API call?
- Dojah / Youverify: are passport, driver's licence, voter's card/PVC (and
  Dojah vNIN) available as API checks, or dashboard/document-analysis only?
- PalmPay: merchant signup requirements and whether an unregistered solo
  developer can get sandbox access without BD approval.
- Paystack: is QR actually available for Nigerian merchants (channels page
  vs docs index/pricing conflict)?
- Monnify: explicit confirmation that sandbox keys are issued without CAC/KYC.
