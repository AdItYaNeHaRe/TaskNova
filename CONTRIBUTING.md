# Contributing to TaskNova

Thank you for showing interest in contributing to TaskNova! We appreciate all contributions, no matter how small. This document will help guide you through the process.

## 📋 Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [How to Contribute](#how-to-contribute)
- [Development Setup](#development-setup)
- [Commit Guidelines](#commit-guidelines)
- [Pull Request Process](#pull-request-process)
- [Coding Standards](#coding-standards)
- [Reporting Bugs](#reporting-bugs)
- [Suggesting Enhancements](#suggesting-enhancements)

---

## Code of Conduct

This project and everyone participating in it is governed by our [Code of Conduct](CODE_OF_CONDUCT.md). By participating, you are expected to uphold this code. Please report unacceptable behavior to the project maintainers.

---

## Getting Started

1. **Fork the repository** - Click the "Fork" button on GitHub
2. **Clone your fork** - `git clone https://github.com/yourusername/TaskNova.git`
3. **Create a feature branch** - `git checkout -b feature/your-feature-name`
4. **Make your changes** - Follow the guidelines below
5. **Commit your changes** - Follow commit message standards
6. **Push to your fork** - `git push origin feature/your-feature-name`
7. **Open a Pull Request** - Describe your changes clearly

---

## How to Contribute

### 🐛 Report Bugs

Found a bug? Please open an issue with:

- **Clear title** describing the problem
- **Steps to reproduce** the issue
- **Expected behavior** vs actual behavior
- **Screenshots** if applicable
- **Environment details** (OS, Python version, Node version, etc.)

Use the Bug Report template when available.

### ✨ Suggest Enhancements

Have ideas to improve TaskNova? Open an issue with:

- **Clear description** of the enhancement
- **Motivation** - why this feature would be useful
- **Possible implementation** suggestions (optional)
- **Examples** from similar projects (optional)

Use the Feature Request template when available.

### 📝 Write Documentation

Documentation improvements are always welcome:

- Clarify existing documentation
- Add examples
- Fix typos
- Create guides for specific tasks
- Improve API documentation

### 💻 Write Code

Want to add features or fix bugs? Great! Please:

1. Check open issues first
2. Comment on issues to express interest
3. Wait for maintainer feedback
4. Follow development guidelines below

---

## Development Setup

### Backend

```bash
cd backend

# Create and activate virtual environment
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
pip install -r requirements-dev.txt  # For development tools

# Setup database
python manage.py migrate

# Create test user
python manage.py createsuperuser

# Run tests
pytest

# Run server
python manage.py runserver
```

### Frontend

```bash
cd frontend/TaskNova

# Install dependencies
npm install

# Run development server
npm run dev

# Run tests
npm run test

# Lint code
npm run lint

# Format code
npm run format
```

---

## Commit Guidelines

Follow conventional commit messages:

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types:

- **feat**: A new feature
- **fix**: A bug fix
- **docs**: Documentation only
- **style**: Code style changes (formatting, missing semicolons, etc)
- **refactor**: Code refactoring without feature changes
- **perf**: Performance improvements
- **test**: Adding or updating tests
- **chore**: Build process, dependencies, tooling

### Scopes:

- **auth**: Authentication-related
- **tasks**: Task management features
- **ai**: AI-powered features
- **analytics**: Analytics features
- **profile**: User profile
- **ui**: User interface
- **api**: API endpoints
- **db**: Database
- **docs**: Documentation

### Examples:

```
feat(tasks): add task filtering by category
fix(auth): resolve JWT token expiration bug
docs(readme): update installation instructions
style(ui): format profile components
refactor(api): simplify user serializer logic
test(tasks): add test for task creation
```

### Commit Message Template

Create `.gitmessage` file and configure:

```bash
git config commit.template .gitmessage
```

---

## Pull Request Process

1. **Update Documentation** - If adding features, update README and relevant docs
2. **Add Tests** - Include tests for new functionality
3. **Follow Style Guide** - Use linters and formatters
4. **Create PR** - Use the pull request template
5. **Link Issues** - Reference related issues: `Closes #123`
6. **Describe Changes** - Explain what and why
7. **Be Responsive** - Respond to review comments promptly

### PR Title Format:

```
[<type>] <description>
```

Examples:

- `[feat] Add email notifications for tasks`
- `[fix] Resolve JWT token refresh issue`
- `[docs] Update API documentation`

### Required PR Checks:

- ✅ Code builds successfully
- ✅ All tests pass
- ✅ No linting errors
- ✅ Documentation updated
- ✅ Follows coding standards

---

## Coding Standards

### Python Backend

```python
# Follow PEP 8
# Use 4 spaces for indentation
# Max line length: 100 characters
# Use type hints

from typing import Optional, List
from django.http import JsonResponse

def get_user_tasks(user_id: int) -> List[dict]:
    """Get all tasks for a user."""
    tasks = Task.objects.filter(user_id=user_id)
    return [task.to_dict() for task in tasks]
```

**Tools:**

```bash
# Format code
black .

# Lint code
flake8 .

# Type checking
mypy .
```

### JavaScript Frontend

```javascript
// Follow ESLint configuration
// Use 2 spaces for indentation
// Use const/let, avoid var
// Use arrow functions
// Add JSDoc comments

/**
 * Fetch user tasks from the API
 * @param {number} userId - The user ID
 * @returns {Promise<Array>} Array of tasks
 */
const fetchUserTasks = async (userId) => {
  try {
    const response = await api.get(`/tasks/?user=${userId}`);
    return response.data;
  } catch (error) {
    console.error("Failed to fetch tasks:", error);
    throw error;
  }
};
```

**Tools:**

```bash
# Lint code
npm run lint

# Format code
npm run format
```

### General Standards

- ✅ Write meaningful variable/function names
- ✅ Keep functions small and focused
- ✅ Add comments for complex logic
- ✅ Use consistent formatting
- ✅ Keep lines reasonably short
- ✅ Avoid deep nesting
- ✅ Follow DRY principle
- ✅ Write tests for new code

---

## Testing

### Backend Tests

```bash
# Run all tests
pytest

# Run specific test file
pytest tests/test_auth.py

# Run with coverage
pytest --cov=. --cov-report=html

# Run specific test
pytest tests/test_auth.py::test_login
```

### Frontend Tests

```bash
# Run all tests
npm run test

# Run specific test
npm run test authService.test.js

# Run with coverage
npm run test -- --coverage
```

### Test Coverage Targets

- Backend: Aim for 80%+ coverage
- Frontend: Aim for 70%+ coverage

---

## Reporting Bugs

When reporting bugs, please include:

1. **Summary** - Quick description
2. **Steps to Reproduce** - Exact steps
3. **Expected Result** - What should happen
4. **Actual Result** - What actually happens
5. **Screenshots** - If applicable
6. **Environment** - OS, versions, etc.
7. **Error Logs** - Stack traces, console errors

Example:

```
Title: Tasks not updating after creation

Steps to Reproduce:
1. Create a new task
2. Add due date and category
3. Click "Create Task"
4. Navigate to dashboard

Expected: New task appears in task list
Actual: Task list is empty or not refreshed
Error: [Error message from console]
Environment: Windows 10, Python 3.11, Chrome 120
```

---

## Suggesting Enhancements

When suggesting features, please include:

1. **Motivation** - Why is this needed?
2. **Proposed Solution** - How should it work?
3. **Alternatives** - Other approaches considered
4. **Impact** - How would it benefit users?

Example:

```
Title: Add task templates for recurring workflows

Motivation: Users often create similar tasks with same structure

Proposal:
- Create template when creating a new task
- Apply template to create similar tasks quickly
- Templates stored in user profile

Impact: Increases productivity for power users
```

---

## Project Maintainers

The TaskNova project is maintained by:

- **Aditya Nehare** - [@yourgithub](https://github.com/yourusername)

Feel free to reach out for guidance or questions!

---

## Licensing

By contributing to TaskNova, you agree that your contributions will be licensed under its MIT License.

---

## Questions?

- 📧 Email: contact@tasknova.com
- 💬 Discord: [Join our community]
- 📓 Discussions: [GitHub Discussions](https://github.com/yourusername/TaskNova/discussions)

Thank you for contributing to TaskNova! 🎉
