// Assemble le site web : Chaimagnifique à la racine, Labass sur /mehdi
import { execSync } from 'node:child_process'
import { cpSync, renameSync, rmSync } from 'node:fs'
const run = (c, cwd) => execSync(c, { stdio: 'inherit', cwd })
run('npm ci --no-audit --no-fund', 'chaimae')
run('npm run build', 'chaimae')
rmSync('dist-mehdi', { recursive: true, force: true })
renameSync('dist', 'dist-mehdi')
cpSync('chaimae/dist', 'dist', { recursive: true })
renameSync('dist-mehdi', 'dist/mehdi')
