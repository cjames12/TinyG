# Agent Instructions

Read and follow these rules before starting any work in this repository.

## Git workflow

### One branch per epic

- All work for an epic happens on its own branch, never directly on `master`.
- Branch name: `epic-<number>-<epic-title>`, with the epic title from `_bmad-output/planning-artifacts/epics.md` in lowercase kebab-case.
  - Example: Epic 1 "Shape Matching Interaction Core" → `epic-1-shape-matching-interaction-core`
- `master` is always the base branch. Before creating an epic branch, update it:
  ```
  git checkout master
  git pull --ff-only origin master
  git checkout -b epic-1-shape-matching-interaction-core
  ```
- If the epic branch already exists, check it out and continue there instead of creating a new one.
- `master` is protected: changes reach it only through a pull request from the epic branch.

### Commit each story before starting the next

- When a story is finished, commit all of its work on the epic branch before starting the next story.
  - Example: finish and commit story 1-1 before beginning story 1-2.
- Commit title: `Story-<epic>-<story>-<Story-Title>`, with the story title from `epics.md` in Title-Case words joined by hyphens, and punctuation such as `&` dropped.
  - Example: Story 1.2 "Silhouette Tap Detection & Success Feedback" → `Story-1-2-Silhouette-Tap-Detection-Success-Feedback`
- Include the story's sprint-status update (`_bmad-output/implementation-artifacts/sprint-status.yaml`) and spec file in the same commit.

## Implementation artifacts layout

Everything for an epic lives in its own folder under `_bmad-output/implementation-artifacts/`:

```
_bmad-output/implementation-artifacts/
├── sprint-status.yaml          # stays at the root (read by sprint-planning scripts)
├── deferred-work.md            # stays at the root
├── spec-<slug>.md              # specs not tied to an epic stay at the root
├── epic-1/
│   ├── epic-1-context.md
│   ├── spec-1-1-<story-slug>.md
│   └── spec-1-2-<story-slug>.md
└── epic-4/
    ├── epic-4-context.md
    └── spec-4-1-<story-slug>.md
```

- Epic contexts, story specs, and story audit/report files go in `epic-<number>/`. Create the folder if it does not exist.
- This overrides the default BMAD paths: when a workflow (e.g. `bmad-build`) looks for or writes `implementation-artifacts/epic-<N>-context.md` or `implementation-artifacts/spec-<N>-<M>-*.md`, use `implementation-artifacts/epic-<N>/…` instead.
- When moving a file, update any references to its old path (spec `context:` frontmatter, `deferred-work.md` `source_spec` entries).
