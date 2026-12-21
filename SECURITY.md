# Security Policy

PROJECT_NAME touches identity verification and payments, so security issues matter more here than in most projects. Thank you for reporting them responsibly.

## Reporting a vulnerability

**Please do not open a public issue, PR or Discussion for a security problem.**

Instead:

1. Go to the repository's **Security** tab → **Report a vulnerability** (GitHub private vulnerability reporting), **or**
2. Message a maintainer listed in [MAINTAINERS.md](MAINTAINERS.md) privately.

Please include:

- What you found and where (file, function, commit)
- Steps to reproduce
- What an attacker could do with it
- Any fix you suggest (optional)

## What happens next

| Step | Target time |
|---|---|
| We acknowledge your report | within 3 days |
| We confirm whether it's a real issue | within 7 days |
| We fix it and publish an advisory | as fast as severity requires |

We will credit you in the advisory unless you'd prefer to stay anonymous.

## Personal data leaks

If you spot real personal data anywhere in this repository (an ID number, BVN, phone number, photo or document), even in old commits, report it **privately** using the steps above. Don't repost or quote it. We will remove it from history.

## Scope

In scope: code in this repository, our CI configuration and published packages.

Out of scope: third-party providers we integrate with. Report those to the provider directly.
