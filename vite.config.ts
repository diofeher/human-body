import { configDefaults, defineConfig } from 'vitest/config'

// relative paths, so the build works under /human-body/ on GitHub Pages
export default defineConfig({
  base: './',
  // other checkouts made inside the repository (.claude/worktrees) have their own tests
  test: { exclude: [...configDefaults.exclude, '.claude/**'] },
})
