# Git and GitHub

Git and GitHub are part of my daily workflow for the projects in this portfolio.

## Fundamentals

```bash
git init
git status
git add .
git commit -m "Add employee CRUD endpoints"
git log --oneline
```

## Branching and merging

```bash
git switch -c feature/login
git switch main
git merge feature/login
git branch -d feature/login
```

## Working with GitHub

```bash
git remote add origin https://github.com/<user>/<repo>.git
git push -u origin main
git pull
```

- Repositories, branches and commit history
- Pull requests: propose a change, review it, then merge
- Resolving basic merge conflicts: open the file, keep the right lines, remove the `<<<<<<<` markers, then commit

## Habits I am building

- Small, focused commits with clear messages
- One branch per change instead of working directly on `main`
- Never committing secrets, keys or passwords
