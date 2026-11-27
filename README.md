# Karahi Express: CI/CD with GitHub Actions + AWS

Pipeline: **Code change > git push > unit tests + security scan > build > S3 artifact > deploy to EC2 > verify production**

## Pipeline stages (`.github/workflows/ci-cd.yml`)

| Stage | What it does | Fails the pipeline when |
|---|---|---|
| Unit tests | `npm ci` then `npm test` (Jest) | any test fails |
| Dependency scan (DevSecOps) | `npm audit` on production dependencies | a HIGH or CRITICAL vulnerability is found |
| Build | Packages app + production dependencies into `build-v<version>-<run>.zip` | packaging fails |
| S3 artifact | Uploads the zip to `s3://BUCKET/builds/` and copies it to `builds/latest.zip` | upload fails |
| Deploy | AWS SSM tells EC2 to download `latest.zip` from S3 and run `deploy.sh` (with automatic rollback on failed health check) | deploy or health check fails |
| Verify | Calls `/api/version` on the live URL and checks it shows the new build number | production shows an old build |

`.github/workflows/codeql.yml` adds CodeQL static analysis (SAST). It needs a public repo or GitHub Advanced Security.

## One-time setup

See `docs/aws-setup.md` (AWS) and then add these GitHub repository secrets
(Settings > Secrets and variables > Actions):

`AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION`, `S3_BUCKET`, `EC2_INSTANCE_ID`, `APP_URL` (e.g. `http://54.12.34.56`)

## Run locally

```
npm install
npm test
npm start      # http://localhost:3000
```

## Demo: make a visible change

1. Edit the tagline in `public/index.html` and bump `"version"` in `package.json` (e.g. 1.0.1).
2. `git add . && git commit -m "Update tagline" && git push`
3. Watch the Actions tab, then refresh the live site. The badge shows the new version and build number.

## Show the pipeline failing on purpose

Break a test (for example change `1450` to `1451` in `tests/app.test.js`), push, and the pipeline stops at "Unit tests" and nothing is deployed.
