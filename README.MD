# Raccoon Checkly Setup

Synthetic monitoring for your Playwright tests and user API endpoints, managed entirely as code with the [Checkly CLI](https://www.checklyhq.com/docs/cli/).

## What this repo does

| What | How |
| --- | --- |
| Runs your Playwright tests as monitors | Every `*.spec.ts` file in `__checks__/playwright/` becomes a Browser check in the **Playwright Checks** group. New files are picked up on the next deploy. |
| Monitors each user endpoint | One API check per user in `__checks__/api/users.json`, created by a reusable function, in the **User API Checks** group. Each check asserts a `200` status and that the response `id` and `name` match the JSON. |
| Keeps your token secret | The API checks send `Authorization: Bearer {{AUTH_TOKEN}}`. The token is stored as a secret in Checkly, never in this repo. |
| Alerts you on failure | Both groups email **raccoon@checklyhq.com** when a check fails, and again when it recovers. |

## Project structure

```
.
├── .github/workflows/checkly.yml     # Optional CI: test on pull requests, deploy from main
├── checkly.config.ts                 # Project settings and defaults
├── package.json
└── __checks__/
    ├── alert_channels.check.ts       # Email alert channel shared by both groups
    ├── playwright/
    │   ├── playwright-group.check.ts # Playwright Checks group (picks up every *.spec.ts here)
    │   ├── automation_exercise_workflow.spec.ts
    │   └── pokemon.spec.ts
    └── api/
        ├── api-group.check.ts        # User API Checks group
        ├── create-user-api-check.ts  # Reusable function: one API check per user
        ├── users.check.ts            # Reads users.json and creates the checks
        └── users.json                # The users to monitor
```

## Getting started

**Requirements:** Node.js 18 or later and a Checkly account.

1. Install dependencies:
   ```bash
   npm install
   ```
2. Log in to Checkly:
   ```bash
   npx checkly login
   ```
3. Add your API token as a secret environment variable:
   - In Checkly, go to **Environment variables** and add `AUTH_TOKEN`.
   - Paste the token only, without `Bearer `.
   - Mark it as **secret** so it's hidden in the UI and logs.
4. Run every check in Checkly's cloud without deploying:
   ```bash
   npx checkly test --record
   ```
5. Preview the changes, then deploy:
   ```bash
   npx checkly deploy --preview
   npx checkly deploy
   ```

## Everyday tasks

### Add a Playwright test

Add a new `*.spec.ts` file to `__checks__/playwright/` and run `npx checkly deploy`. It becomes a Browser check in the Playwright Checks group automatically, with the group's alerting and schedule. Give the test a descriptive name, since that name appears in results and alert emails.

### Add or remove a monitored user

Edit `__checks__/api/users.json` and deploy. Each entry needs an `id`, a `name` and a `profile_url`. Removing an entry deletes its check on the next deploy.

### Run only some checks

```bash
npx checkly test pokemon        # by file name
npx checkly test --grep "User"  # by check name
```

### Change alerts, frequency or locations

| Setting | Where |
| --- | --- |
| Alert email address | `__checks__/alert_channels.check.ts` |
| Browser check frequency (every 2 hours) | `browserChecks.frequency` in `__checks__/playwright/playwright-group.check.ts` |
| API check frequency (every 10 minutes) | `checks.frequency` in `checkly.config.ts` |
| Locations (`us-east-1`, `eu-central-1`) | `locations` in each group file |
| Retries for the API checks | `retryStrategy` in `__checks__/api/api-group.check.ts` |

Browser checks use more of your plan's monthly runs than API checks, so keep their frequency in mind if you add many tests.

## Optional: GitHub Actions CI

`.github/workflows/checkly.yml` tests your checks on every pull request and deploys them automatically when changes reach `main`. It's inactive until you add two secrets, so it won't fail if you don't use it.

To turn it on:

1. In Checkly, create an API key in your user settings with a role that can deploy, such as **Read & Write**, and copy your account ID from your account settings. A **Read & Run** key can run the tests but will fail on deploy with `Forbidden`.
2. In GitHub, go to **Settings → Secrets and variables → Actions** and add them as `CHECKLY_API_KEY` and `CHECKLY_ACCOUNT_ID`.

Your `AUTH_TOKEN` stays in Checkly; it doesn't need to be added to GitHub. Each CI run uses check runs from your plan.

## How it handles common problems

- **Slow API wake-ups:** the user API can take a while to respond after being idle. API checks allow up to 30 seconds (flagged as degraded after 10) and retry up to twice from another region before alerting.
- **Regional cookie banners:** the store test clicks the GDPR consent banner if it appears within 5 seconds, and continues if it doesn't, since it only shows in some regions.

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| API checks fail with `401` or `403` | `AUTH_TOKEN` is missing, misspelled, or includes `Bearer ` |
| A new spec file wasn't picked up | It's not in `__checks__/playwright/`, or doesn't end in `.spec.ts` |
| A browser check fails after the site changes | A button or link text changed; open the result's screenshot, video and trace in Checkly to see where it stopped |
| `checkly test` says no runs are left | Your plan's monthly check runs are used up; lower frequencies or check your usage page |