# CI/CD

These are learning notes. I am studying CI/CD concepts and practicing with GitHub Actions; I do not claim production pipeline ownership.

## Concepts

- **Continuous Integration (CI)**: every change is built and tested automatically, so problems appear early.
- **Continuous Delivery**: every passing change is kept in a deployable state.
- **Continuous Deployment**: passing changes are released automatically.

## A typical pipeline

```text
Developer -> GitHub repository -> GitHub Actions -> Build -> Test -> Docker image -> Deployment target
```

## Related topics

- YAML fundamentals and workflow files (`.github/workflows/*.yml`)
- Build and test automation for a Maven project
- Environment configuration and secrets kept outside the code
- Monitoring and logging concepts after deployment

See `github-actions.yml` for a demonstration workflow and `docker.md` for the container side.
