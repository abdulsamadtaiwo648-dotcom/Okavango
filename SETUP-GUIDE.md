# Setup guide (for the repo owner, delete after setup)

## 0. Pick the name, then find and replace

Replace `PROJECT_NAME` and `ORG_NAME` in every file. On Mac or Linux, from the repo folder:

```bash
grep -rl "PROJECT_NAME\|ORG_NAME" . | xargs sed -i '' -e 's/PROJECT_NAME/mpaka/g' -e 's/ORG_NAME/mpaka-dev/g'
# on Linux, use: sed -i (with no '')
```

## 1. Create the organization

github.com → your avatar → **Your organizations → New organization → Free**.

## 2. Create the repo

- Inside the org: **New repository**, set to **Public**.
- Do **not** tick "Add README" (you're uploading your own).
- Upload these files (drag and drop on github.com works, or push with git).

## 3. Add the LICENSE

**Add file → Create new file**, type `LICENSE`, click **Choose a license template → Apache License 2.0**, then commit.

## 4. Paste the description and topics

Repo homepage → ⚙️ next to **About**.

**Description** (choose one):

> Open-source toolkit for KYC/ID verification and cross-border payments across Africa. Plug in once, work everywhere. Starting with 🇳🇬 🇰🇪 🇿🇦 🇧🇼.

*Shorter:*

> One interface for African ID verification and cross-border payments. Open source, community built.

**Topics:**
`kyc` `identity-verification` `payments` `fintech` `africa` `cross-border-payments` `compliance` `open-source` `nigeria` `kenya` `south-africa` `botswana`

## 5. Protect `main`

**Settings → Rules → Rulesets → New branch ruleset**
- Name: `protect-main` · Enforcement: **Active** · Target: default branch
- ✅ Restrict deletions
- ✅ Block force pushes
- ✅ Require a pull request before merging, with **1** required approval
  - ✅ Require review from Code Owners
  - ✅ Dismiss stale approvals when new commits are pushed
- (Later, once CI exists) ✅ Require status checks to pass

**Settings → General → Pull Requests:** allow **squash merging** only, and tick **Automatically delete head branches**.

## 6. Turn on features

- **Settings → General → Features:** ✅ Issues · ✅ Discussions
- **Settings → Code security:** ✅ Private vulnerability reporting · ✅ Dependabot alerts · ✅ Secret scanning / push protection

## 7. Create teams and invite people

**Org → Teams → New team:**
`maintainers`, `team-nigeria`, `team-kenya`, `team-south-africa`, `team-botswana`

Give each team access: **Repo → Settings → Collaborators and teams → Add teams**
- `maintainers` → **Maintain**
- country teams → **Write** (active contributors) or **Triage** (issue helpers)

Invite people: **Org → People → Invite member** (enter their GitHub username), then add them to a team.
Keep the **Owner** role to 2 people.

## 8. Create labels

See `.github/labels.md`.

## 9. Seed the first issues (so people have something to grab)

- `[Country]: Nigeria spec (ID types, providers, rails, compliance)` (country:ng, good first issue)
- `[Country]: Kenya spec` (country:ke, good first issue)
- `[Country]: South Africa spec` (country:za, good first issue)
- `[Country]: Botswana spec` (country:bw, good first issue)
- Discussion: **"Pick the stack"** (vote: TypeScript / Python / Go + OpenAPI spec)
- Discussion: **"Read-up: existing work"**, e.g. Mojaloop (open-source payments platform) and existing commercial KYC aggregators, so we build what's missing, not duplicates

## 10. Announce in WhatsApp

> Repo is live 🚀 github.com/ORG_NAME/PROJECT_NAME
> 1. Star it ⭐
> 2. Read CONTRIBUTING.md
> 3. Pick an issue, comment "I'll take this"
> 4. Drop your GitHub username here if you want to join a country team
> Ideas go in Discussions, not here, so nothing gets lost 🙏
