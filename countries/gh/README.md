# Ghana (`gh`)

> **Status:** 🔴 not started · 🟡 **researching** · 🟢 spec done · ✅ validators + adapters shipped
> **Lead:** @1realbzy

Every fact on this page needs a source link. Unsourced lines get the `needs-source` label.

Sources were checked on 2026-12-22.

## 1. ID types

| ID type | Issuer | Format (length, characters) | Checksum? | Source |
|---|---|---|---|---|
| Ghana Card PIN (personal identification number) | National Identification Authority (NIA) | 3-letter country code, 8 or 9 digits, checksum character, split by hyphens. For Ghanaians: `GHA-XXXXXXXXX-X` | Yes. The last character is a digit or a letter. The algorithm is not published | [OECD/GRA TIN note][oecd] |
| Non-Citizen Ghana Card PIN | NIA | Same structure. The country code shows the holder's nationality at first registration. The card says "NON-CITIZEN IDENTITY CARD" in red | Same as above | [OECD/GRA TIN note][oecd], [NIA FAQ][nia-faq] |
| TIN, individuals | Ghana Revenue Authority (GRA) | The Ghana Card PIN since 1 April 2021 | Same as the Ghana Card PIN | [OECD/GRA TIN note][oecd], [GRA Verify TIN][gra-tin] |
| TIN, organisations and some non-residents | GRA | 11 characters. A letter prefix (`P`, `C`, `G`, `Q` or `V`) then digits, e.g. `P00` for non-resident individuals | Not found | [OECD/GRA TIN note][oecd] |
| Passport | Ministry of Foreign Affairs and Regional Integration | Not found from the issuer. Provider docs use `G` plus 7 digits † | Not found | [Passport Office][passport] |
| Driver's licence | Driver and Vehicle Licensing Authority (DVLA) | Not found | Not found | [DVLA services][dvla] |
| Voter ID | Electoral Commission (EC) | Not found | Not found | [EC registration][ec] |
| SSNIT number | Social Security and National Insurance Trust (SSNIT) | Not found | Not found | [SSNIT][ssnit] |

† Only in provider docs ([Dojah][dojah-pass], [Youverify][yv-pass]). We found no Passport Office source for it.

**Ghana Card PIN notes**

- The PIN never changes, even if the holder changes nationality later ([OECD/GRA TIN note][oecd]).
- GRA's old 11-character TIN for individuals was replaced by the Ghana Card PIN ([OECD/GRA TIN note][oecd]).
- SSNIT asks new members to register with their Ghana Card number, and existing members to merge their SSNIT and Ghana Card numbers ([SSNIT][ssnit]).
- Children below 6 get a PIN linked to a parent's Ghana Card ([NIA FAQ][nia-faq]).

## 2. Verification providers

| Provider | ID types covered | Sandbox? | Docs |
|---|---|---|---|
| | | | |

## 3. Payment rails

| Rail (bank transfer, mobile money, card…) | Operator | Cross-border? | Docs |
|---|---|---|---|
| | | | |

## 4. Compliance

- **Data protection law:**
- **Regulator:**
- **Consent requirements:**
- **Data retention rules:**
- **Sources:**

## 5. Open questions

- What is the Ghana Card PIN checksum algorithm? No official source found.
- Is the middle part of the PIN 8 digits or 9? The OECD/GRA note says 8 or 9. Is the 8-digit form still issued?
- What are the official formats of passport, driver's licence, voter ID and SSNIT numbers?

[oecd]: https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/Ghana-TIN.pdf
[nia-faq]: https://nia.gov.gh/faqs/
[gra-tin]: https://gra.gov.gh/online-tools/verify-tin/
[passport]: https://passport.mfa.gov.gh/required-documents
[dvla]: https://www.dvla.gov.gh/services
[ec]: https://ec.gov.gh/registration/
[ssnit]: https://www.ssnit.org.gh/become-a-member/
[dojah-pass]: https://docs.dojah.io/api-reference/individual-verification/ghana/passport
[yv-pass]: https://doc.youverify.co/api-reference/quickcheck/kyc--ghana/verify-international-passport
