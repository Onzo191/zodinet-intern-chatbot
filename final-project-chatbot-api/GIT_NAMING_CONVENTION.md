# Featured Branch Workflow

This document outlines our Git workflow, branching strategy, and commit conventions for consistent development practices.

## Table of Contents

- [Branches](#branches)
- [Conventional Commits](#conventional-commits)
- [Workflow](#workflow)
- [Pull Request](#pull-request)

## Branches

Our branching strategy follows a structured approach with different branch types for different purposes:

### `main`
- **Purpose**: Public Releases
- **Strategy**: Rebase and fast-forward (take history as is from staging)
- **Protection**: This branch contains production-ready code

### `staging`
- **Purpose**: Stakeholder review
- **Strategy**: Rebase and fast-forward (take history as is from dev)
- **Usage**: Pre-production testing and stakeholder approval

### `dev`
- **Purpose**: Internal dev testing, integration testing
- **Strategy**: Rebase and fast-forward (take history as is from sprint increment)
- **Usage**: Main development integration branch

### `sprint/<sprint_number>`
- **Purpose**: Sprint-specific development
- **Usage**: Commits from PBI/bug branches are being merged and squashed by PR
- **Example**: `sprint/2024-q1-sprint-1`

### PBI/Bug Branch
**Naming Convention**: `pbi/<pbi_number>—<short_description>/dev` or `bug/<bug_number>—<short_description>/dev`

- **Purpose**: The branches in which the work is being done
- **Example**: `pbi/123-login-ui/dev`

### PBI/Bug Child Branch
**Naming Convention**: `pbi/<pbi_number>/task/<child_pbi_number>—<short_description>` or `bug/<bug_number>/task/<child_pbi_number>—<short_description>`

- **Purpose**: The children's branch in which the work is being done
- **Example**: `pbi/123/task/456-login-form`

### Improve Branch
**Naming Convention**: `improve/<pbi_number>—<short_description>/dev`

- **Purpose**: The branches related to the work have been merged and still need to be improved
- **Example**: `improve/123-remove-obsoleted-envs/dev`

## Conventional Commits

Commit messages must follow certain conventions to maintain consistency and enable automated tooling.

### Commit Types

- **build**: Changes that affect the build system or external dependencies (example scopes: gulp, broccoli, npm)
- **ci**: Changes to our CI configuration files and scripts
- **docs**: Documentation only changes
- **feat**: A new feature
- **chore**: An update on existing feature
- **fix**: A bug fix
- **perf**: A code change that improves performance
- **refactor**: A code change that neither fixes a bug nor adds a feature
- **style**: Changes that do not affect the meaning of the code (white space, formatting, missing semi-colons, etc)
- **test**: Adding missing tests or correcting existing tests

### PBI Number Requirement

We're enforcing adding the PBI number to keep track of the work.

### Commit Message Format

```
<type>: <description>
#<pbi_number>
```

### Example

```
fix: need to depend on latest React.js version
#1234
```

## Workflow

1. **Feature Development**: Work is done in PBI/bug branches or their child branches
2. **Integration**: Changes are merged into sprint branches via Pull Request with squash
3. **Testing**: Code moves through dev → staging → main with rebase and fast-forward
4. **Release**: Main branch contains production-ready code for public releases

## Pull Request

- All changes to sprint branches must go through Pull Request process
- Commits from PBI/bug branches are squashed when merged
- Ensure all tests pass and code review is completed before merging
- Include PBI number in PR title and description for traceability

## Best Practices

1. **Keep branches focused**: Each PBI/bug branch should address a single feature or fix
2. **Use descriptive names**: Branch names should clearly indicate the work being done
3. **Regular rebasing**: Keep feature branches up to date with target branches
4. **Clean commit history**: Use meaningful commit messages following conventional commits
5. **Test before merging**: Ensure all tests pass in the appropriate environment before promotion
