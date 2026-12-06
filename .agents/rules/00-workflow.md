# Workflow Rules

- **Inspect first:** Always inspect existing files, folder structure, and related modules before proposing or making changes.
- **Plan before implementing:** Outline the files to touch and verify alignment with `docs/ARCHITECTURE.md` and `docs/BLACK_MAMBA_CLAN_BUILD_GUIDE.md` before writing code.
- **Build incrementally:** Implement one cohesive slice at a time and verify each slice before moving to the next.
- **Preserve working functionality:** Never overwrite or delete working features without stating why and confirming the change is required.
- **No unnecessary dependencies:** Do not add npm packages beyond the approved stack without justifying the addition in `docs/DECISIONS.md` first.
- **Reuse components:** Check and reuse shared primitives in `components/ui/` and existing domain components before creating new ones.
- **Single implementation per feature:** Never maintain duplicate or competing implementations for the same query, validation, or UI behavior.
- **Track progress:** Update `docs/PROGRESS.md` after completing each task (and `docs/TESTING.md` when adding or running checks).
- **Fix errors immediately:** Resolve TypeScript, ESLint, build, or runtime errors before continuing to the next task.
- **Verify after major changes:** Run `npx tsc --noEmit` and `npm run lint` after every major change and report the exact results.
