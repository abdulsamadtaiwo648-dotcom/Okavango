# Uganda (`ug`)

> **Status:** 🔴 not started · 🟡 **researching** · 🟢 spec done · ✅ validators + adapters shipped
> **Lead:** TBD

Every fact on this page needs a source link. Unsourced lines get the `needs-source` label.

Sources were checked on 2026-12-22. A ‡ marks a claim we read only in a search engine's summary of the page, because the page itself would not load or was not opened. Check those before you build on them.

## 1. ID types

| ID type | Issuer | Format (length, characters) | Checksum? | Source |
|---|---|---|---|---|
| National Identification Number (NIN), citizens | National Identification and Registration Authority (NIRA) | NIRA decides the form; the law does not set it. A provider accepts 14 letters and digits (`^[A-Z0-9]{14}$`, any case). No official source for the length | Not found | [Act section 68][ropa], [regulation 18(2)][ropa-regs], [Smile ID][smile-ug] |
| National ID card (card number, separate from the NIN) | NIRA | 9 digits ‡. No official source for the length. Card valid for ten years | Not found | [Regulations 18 and 19, and forms][ropa-regs], [Trinsic][trinsic] |
| Alien identification number and card | NIRA | NIRA decides the form. Length not found | Not found | [Act sections 72 and 73][ropa], [regulation 18(2)][ropa-regs] |
| Refugee identification document (carries an identity number) | Commissioner for Refugees | Not found in the regulations. 12 digits, the first three for location ‡ (2018 report) | Not found | [Refugees Regulations, 2010, regulation 42][ref-regs], [World Bank ID4D][id4d] |
| Passport (each has a serial number) | Passport Control Officer, for the citizenship and immigration board | Not found | Not found | [Citizenship and Immigration Control Act, section 40][ucic], [Passport Regulations, 2004, regulation 10][pass-regs] |
| Driving licence (formerly "driving permit") | Ministry of Works and Transport | Not found | Not found | [2023 amendment regulations][licence-regs] |
| Tax Identification Number (TIN) | Uganda Revenue Authority (URA) | 10 digits | Not found | [URA][tin] |
| Voter number | Electoral Commission | Not found. No official source read | Not found | [Dojah voter lookup][dojah-voter] |

**Do not validate the NIN beyond its length and characters.** A [community library][nin-lib] ‡ describes two letters (`CM` or `CF` for citizens), eight digits, then four letters or digits. No official source says so, and the regulations leave the form to NIRA.

**When a number is required.** Government and public service providers must ask for a NIN, alien identification number or the matching card. The [Act, section 66][ropa], names bank accounts, insurance, consumer credit and financial services among those services.

## 2. Verification providers

In alphabetical order. A listing is not a recommendation.

| Provider | ID types covered | Sandbox? | Docs |
|---|---|---|---|
| Dojah | NIN (needs the mother's maiden name), voter lookup, telco subscriber | Yes | [NIN][dojah-nin], [voter][dojah-voter], [telco][dojah-telco], [sandbox][dojah-sandbox] |
| NIRA (the national register itself) | National ID information | Test environment for institutions that connect | [NIRA presentation][nira-pres] |
| Smile ID | NIN (`NATIONAL_ID_NO_PHOTO`); returns no photo | Yes | [Uganda][smile-ug], [test IDs][smile-test] |

**Connecting to NIRA directly** ([NIRA presentation][nira-pres], 2023): write to the Executive Director, hold technical talks, sign a memorandum of understanding that sets access levels, then move from the test environment to production over a VPN. NIRA bills each record accessed, except to government. It offers a yes or no check and, with the person's consent, a check that returns their details.

**Fees.** NIRA's [summary of the 2024 fee amendment][nira-fees] lists, for bulk access or bulk use of the register, a range "starting with 45 Shs to Ug. Shs. 100 for verification" and UGX 500 "for each record in respect of an individual". Confirm the current price with NIRA.

**Test data.** Dojah's [NIN example][dojah-nin] is 13 characters long, so it fails Smile ID's 14-character rule. Do not copy it into a fixture.

## 3. Payment rails

| Rail (bank transfer, mobile money, card…) | Operator | Cross-border? | Docs |
|---|---|---|---|
| UNISS: real-time gross settlement, which also settles the other systems | Bank of Uganda | Links to EAPS and REPSS | [Oversight framework][bou-frame], [UNCDF assessment][uncdf] |
| Automated clearing house: EFT credits and debits, and cheques, in UGX, USD, EUR, GBP and KES | Bank of Uganda | Not found | [Oversight framework][bou-frame], [UNCDF assessment][uncdf] |
| Mobile money (MTN, Airtel and others), issued by licensed e-money issuers | Licensed operators | Needs separate approval | [Oversight framework][bou-frame], [MTN developer portal][momo], [Airtel developer portal][airtel] |
| East African Payment System (EAPS): links the settlement systems of East African Community countries | Central banks | Yes | [UNCDF assessment][uncdf] |
| REPSS: settlement among COMESA countries | COMESA | Yes | [UNCDF assessment][uncdf] |
| PAPSS: payments in African currencies. KCB Bank Uganda added it on 16 December 2026 | PAPSS, through member banks | Yes | [Ecofin][papss] |

**Cheque limit is falling.** From 1 January 2027 the largest interbank shilling cheque drops from UGX 10 million to UGX 5 million ([report][switch], [Bank of Uganda questions and answers][cheque] ‡).

**No national switch yet.** The Bank of Uganda's planned National Payment Switch, meant to connect banks and mobile money, is long delayed ([CEO East Africa][switch]). Do not assume bank-to-wallet transfers interoperate.

**Licensing.** Nobody may offer a payment service without a Bank of Uganda licence (National Payment Systems Act, section 6, quoted in the [oversight framework][bou-frame]). A licensed provider needs explicit approval to add cross-border transfers.

## 4. Compliance

This points to the law. It is not legal advice. Numbers are from the [Data Protection and Privacy Act, 2019][dppa], unless marked AMLA (the Anti-Money Laundering Act, 2013, as replaced by the [2017 amendment][aml-2017]).

- **Data protection law:** Data Protection and Privacy Act, 2019, and the [Data Protection and Privacy Regulations, 2021][dpr] ‡.
- **Regulator:** the Personal Data Protection Office, under the National Information Technology Authority ‡ ([overview][dlapiper]). Organisations that collect or process personal data must be on the data protection register (section 29).
- **Consent requirements:** prior consent (section 7(1)), unless an exception applies, such as a legal duty or a contract (section 7(2)).
- **Data retention rules:** no longer than necessary, unless the law, a lawful purpose, a contract or the person's consent allows it (section 18). Accountable persons must keep identity and transaction records for **at least ten years** (AMLA section 7).
- **Special cases:**
  - **Financial information is special personal data**, with health, sexual life, religious or philosophical beliefs and political opinions. Collecting it is prohibited unless an exception applies (section 9).
  - A child's data needs a parent's or guardian's consent, unless the law requires it or it is for research or statistics (section 8).
  - Storing or processing data outside Uganda needs a country with protection at least equal to this Act, or the person's consent (section 19).
  - Report a breach to the regulator immediately. It decides whether you must tell the people affected (section 23).
- **Checking identity:** accountable persons may not keep anonymous or fictitious accounts, and must identify the customer and beneficial owner and verify them from reliable, independent sources (AMLA section 6).
- **Sources:** [Data Protection and Privacy Act][dppa], [Anti-Money Laundering (Amendment) Act 2017][aml-2017]. We did not check for amendments to either after these texts.

## 5. Open questions

- What are the official length and characters of the NIN, alien identification number and card number? Does any have a check digit?
- What are the formats of passport, driving licence, refugee ID and voter numbers?
- Who issues driving licences day to day, and is there an official page for the licence number?
- How can a developer verify refugee IDs, and which providers do it?
- What are the current NIRA prices and onboarding terms for a private company?
- Have the Anti-Money Laundering Act or the Data Protection and Privacy Act been amended since the texts cited here? Check the current revised editions.
- Which Ugandan banks and wallets can send and receive through PAPSS?
- What are the mobile money transaction limits?

[smile-ug]: https://docs.usesmileid.com/id-coverage/verify-with-id-number/uganda
[smile-test]: https://docs.usesmileid.com/developer-resources/essentials/testing-in-sandbox/test-id-number
[trinsic]: https://docs.trinsic.id/docs/uganda-nid-match-2
[nin-lib]: https://docs.rs/uganda-national-identification-number/latest/uganda_national_identification_number/
[id4d]: https://documents1.worldbank.org/curated/en/921761542144309171/pdf/132011-REVISED-PUBLIC-ID4D-Uganda-Diagnostic-12282018.pdf
[ucic]: https://www.ngobureau.go.ug/sites/default/files/laws_regulations/2020/12/The%20Uganda%20Citizenship%20and%20Immigration%20Act.pdf
[pass-regs]: https://demo.immigration.go.ug/sites/default/files/2021-06/Passport-Regulations-2004.pdf
[ropa]: https://bills.parliament.ug/attachments/Laws%20of%20Uganda%20(Acts)%20-%20THE%20REGISTRATION%20OF%20PERSONS%20ACT,%202015.pdf
[ropa-regs]: https://www.nira.go.ug/media/2022/08/Registration-of-Persons-SI-2015.pdf
[ref-regs]: https://www.ecoi.net/en/file/local/1237978/1930_1414507514_544e4f154.pdf
[licence-regs]: https://works.go.ug/wp-content/uploads/2026/04/Traffic-and-Road-Safety-Driving-Tests-and-Special-Provisions-for-Drivers-of-Public-Service-Vehicles-and-Goods-Vehicles-Amendment-Regulations-2023.pdf
[tin]: https://ura.go.ug/en/domestic-taxes/tin-application/tin-registration-individual/
[dojah-nin]: https://docs.dojah.io/api-reference/individual-verification/uganda/nin
[dojah-voter]: https://docs.dojah.io/api-reference/individual-verification/uganda/voter-id
[dojah-telco]: https://docs.dojah.io/api-reference/individual-verification/uganda/telco-subscriber
[dojah-sandbox]: https://docs.dojah.io/api-reference/get-started/sandbox-test-data
[nira-pres]: https://id4africa.com/wp-content/uploads/2023/06/PS1-S3-5-Rosemary-Kisembo-NIRA-Uganda.pdf
[nira-fees]: https://www.nira.go.ug/media/2024/10/SUMMARY-OF-THE-REGISTRATION-OF-PERSONS-FEES.pdf
[bou-frame]: https://bou.or.ug/uploads/Revised_BOU_National_Payment_Systems_Oversight_Framework_2025_698b3e9745.pdf
[uncdf]: https://migrantmoney.uncdf.org/wp-content/uploads/2025/05/Uganda-Infrastructure-Assessment-Report_April2025.pdf
[momo]: https://momodeveloper.mtn.com/
[airtel]: https://developers.airtel.africa/
[papss]: https://www.ecofinagency.com/news-finances/1712-61955-africas-local-currency-payment-system-adds-kcb-in-uganda
[switch]: https://www.ceo.co.ug/bank-of-ugandas-vital-payments-switch-stuck-in-limbo-amid-lobbying-claims-and-competing-business-interests/
[cheque]: https://bou.or.ug/uploads/FA_Qs_Reduction_in_interbank_cheque_value_limits_4703e53fa3.pdf
[dppa]: https://library.health.go.ug/file-download/download/public/1274
[aml-2017]: https://bills.parliament.ug/attachments/ACT%20-%20THE%20ANTI%20MONEY%20LAUNDERING%20%28%20AMENDMENT%20%29%20ACT%2C2017.pdf
[dpr]: https://www.scribd.com/document/702384716/Data-Protection-and-Privacy-Regulations-2021
[dlapiper]: https://www.dlapiperdataprotection.com/guide.pdf?c=UG
