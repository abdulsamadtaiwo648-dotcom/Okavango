# Kenya (`ke`)

> **Status:** 🟡 **researching** · 🔴 not started · 🟢 spec done · ✅ validators + adapters shipped
> **Lead:** @Craggy-sense

Every fact on this page needs a source link. Unsourced lines get the `needs-source` label.

## 1. ID types

| ID type | Issuer | Format (length, characters) | Checksum? | Source |
|---|---|---|---|---|
| Kenyan national identity card | National Registration Bureau (NRB), under the Registration of Persons Act, Cap. 107 | `needs-source` — confirm number format from a primary government source before implementing validation | `needs-source` | [NRB](https://nrb.ecitizen.go.ke/) |

## 2. Verification providers

| Provider | ID types covered | Sandbox? | Docs |
|---|---|---|---|
| Smile ID | Kenyan National ID; provider says it checks against IPRS | `needs-source` — confirm sandbox coverage and test data with current provider docs | [Supported IDs & Country Capabilities](https://help.usesmileid.com/hc/en-us/articles/52829787612049-Supported-IDs-Country-Capabilities) |

## 3. Payment rails

| Rail (bank transfer, mobile money, card…) | Operator | Cross-border? | Docs |
|---|---|---|---|
| Mobile phone money transfer services | Operators authorised as payment service providers under the National Payment System Act 2011 and National Payment System Regulations 2014 | `needs-source` — assess per operator and product | [Central Bank of Kenya: National Payments System](https://www.centralbank.go.ke/national-payments-system/) |

## 4. Compliance

- **Data protection law:** Data Protection Act, No. 24 of 2019. [Official Act (ODPC-hosted PDF)](https://odpc.go.ke/wp-content/uploads/2024/02/TheDataProtectionAct__No24of2019.pdf)
- **Regulator:** Office of the Data Protection Commissioner (ODPC). [ODPC](https://www.odpc.go.ke/)
- **Consent requirements:** The Act sets conditions for consent, including that the controller or processor must be able to demonstrate it and that a data subject may withdraw it, subject to the Act. Consent is not the only possible lawful basis for processing; determine the applicable basis for each workflow. [Data Protection Act, section 32](https://odpc.go.ke/wp-content/uploads/2024/02/TheDataProtectionAct__No24of2019.pdf#page=22)
- **Data retention rules:** Personal data should not be retained in identifiable form longer than necessary for the collection purpose, subject to applicable legal requirements. Define retention per workflow and applicable sector rules; do not infer that “Okavango stores nothing” removes customer/provider obligations. [ODPC: Rights of a Data Subject](https://odpc.go.ke/rights-of-a-data-subject/)
- **Sources:** [Data Protection Act](https://odpc.go.ke/wp-content/uploads/2024/02/TheDataProtectionAct__No24of2019.pdf) · [ODPC consent guidance](https://www.odpc.go.ke/wp-content/uploads/2025/09/Guidance-note-on-Consent.pdf) · [CBK National Payments System](https://www.centralbank.go.ke/national-payments-system/)

## 5. Open questions

- What primary NRB source can confirm the national ID number’s exact format and whether any checksum exists?
- Which provider products have a currently documented Kenya sandbox, and what synthetic test cases are permitted?
- Which Kenya provider adapters should v0.1 support, and what minimum common verification request/response should they implement?
- Which payment details belong in this country file while Okavango’s first release is identity-only?
