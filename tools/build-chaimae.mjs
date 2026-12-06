// Construit chaimae/ et le copie dans dist/chaimae (servi sur /chaimae)
import { execSync } from 'node:child_process'
import { cpSync, rmSync } from 'node:fs'
const run = (c, cwd) => execSync(c, { stdio: 'inherit', cwd })
run('npm ci --no-audit --no-fund', 'chaimae')
run('npm run build', 'chaimae')
rmSync('dist/chaimae', { recursive: true, force: true })
cpSync('chaimae/dist', 'dist/chaimae', { recursive: true })
