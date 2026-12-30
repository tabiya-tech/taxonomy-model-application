# Security Policy

The Taxonomy Model App team and community take security bugs in this project seriously. We appreciate your efforts to disclose your findings in a coordinated way, and will make every effort to acknowledge your contributions.

## Reporting a Vulnerability

**Please don't report security vulnerabilities through public GitHub issues, pull requests, or discussions.**

Email [hi@tabiya.org](mailto:hi@tabiya.org) instead, with a subject line starting with `Security:`.

Include as much of the following as you can:

- **What is affected:** the part of the Taxonomy Model App (for example the REST API, authentication and authorization, CSV import and export, the frontend, or the infrastructure code) and the commit you tested.
- **The type of issue:** for example authentication bypass, access to an unreleased model without permission, injection, exposed secrets, or privilege escalation.
- **How to reproduce it:** steps or a proof of concept.
- **The impact:** what an attacker could do with it.
- **A suggested fix**, if you have one.

Don't include real personal data, API keys, or tokens in your report. If you came across any, describe what kind of data it was rather than sending it.

## What to Expect

- We'll confirm we've received your report within **3 business days**.
- We'll send you a first assessment within **10 business days**, and keep you updated while we work on a fix.
- We'll tell you when the issue is fixed and agree on a disclosure date with you. Please don't disclose the issue publicly before then.
- We'd like to credit you when we disclose the issue. Tell us if you'd rather stay anonymous.

## Scope

**In scope:** the code and configuration in this repository, including the backend, the frontend, the API specifications, the locales, the pipelines, and the infrastructure code (`iac/`).

**Out of scope:**

- **Deployments run by other operators.** If the problem is in an operator's own configuration, contact that operator. If it's in the code here, report it to us.
- **Third-party services** such as AWS, MongoDB Atlas, Sentry, SonarCloud, and Pulumi. Report those to the provider.
- **Mistakes in the taxonomy data** (labels, descriptions, or relationships) that have no security impact. Open a regular [issue](https://github.com/tabiya-tech/taxonomy-model-application/issues) for those.
- **Known vulnerabilities in dependencies.** Report those to the dependency's maintainers. If the Taxonomy Model App uses a dependency in a way that makes it exploitable, do report that to us.
- Denial-of-service attacks, social engineering, and physical attacks.

## Testing Guidelines

- Test against your own environment. The [README](README.md#getting-started) and the READMEs of the subprojects show how to set one up. Don't test against deployments you don't operate, including [taxonomy.tabiya.tech](https://taxonomy.tabiya.tech).
- Don't access, change, or delete other people's data. If you get access to sensitive data by accident, stop, don't keep it, and tell us in your report.
- Don't run load tests or automated scans against live services.

## Supported Versions

We fix security issues on the `main` branch and deploy them to the Open Taxonomy Platform with the next version tag. If you run your own deployment, keep it up to date with `main` to get security fixes.
