# 2-minute demo script (fast-forward the waiting parts)

| Time | Show | Say |
|---|---|---|
| 0:00 | Live site (current version badge) | "This is my live app on EC2. It shows version 1.0.0, build 5." |
| 0:10 | VS Code: edit tagline + bump version to 1.0.1 | "I make a visible change: new tagline and version." |
| 0:25 | Terminal: commit and push | "I commit and push to main." |
| 0:35 | GitHub Actions: run starts | "The push triggers the pipeline automatically." |
| 0:45 | Unit tests job (green) | "Unit tests run first. If they fail, nothing else runs." |
| 0:55 | Dependency scan job (+ CodeQL tab) | "DevSecOps: dependency scan and CodeQL check security." |
| 1:05 | Build job log, zip name | "The app is built and packaged as build-v1.0.1-6.zip." |
| 1:15 | S3 console: builds/ folder | "The artifact is stored in S3, and latest.zip points to it." |
| 1:30 | Deploy job log | "Deploy pulls the latest build from S3 and installs it on EC2, then verifies production." |
| 1:45 | Refresh live site | "Same URL now shows the new tagline, version 1.0.1, build 6. The change reached production." |
| 1:55 | Actions summary (all green) | "Code to production, fully automated." |
