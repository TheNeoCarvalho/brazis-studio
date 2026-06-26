const { spawnSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const scriptDir = __dirname;
const arch = process.arch === 'x64' ? 'x64' : 'ia32';
let real7za = path.join(scriptDir, 'node_modules', '7zip-bin', 'win', arch, '7za.exe');
if (!fs.existsSync(real7za)) {
    real7za = path.join(scriptDir, 'node_modules', '7zip-bin', 'win', 'x64', '7za.exe');
}

const args = process.argv.slice(2);

let outputDir = null;
for (const arg of args) {
    const m = arg.match(/^-o(.+)$/);
    if (m) outputDir = m[1];
}

function getAllFiles(dir) {
    const entries = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            entries.push(...getAllFiles(full));
        } else if (entry.isFile()) {
            entries.push(full);
        }
    }
    return entries;
}

const result = spawnSync(real7za, args, { stdio: ['ignore', 'pipe', 'pipe'] });

const ok = result.status === 0;
const symlinkErr = !ok && (result.stderr || '').includes('Cannot create symbolic link');

if (ok) {
    process.exit(0);
}

if (symlinkErr && outputDir && fs.existsSync(outputDir)) {
    const zeroFiles = getAllFiles(outputDir).filter(f => fs.statSync(f).size === 0);
    for (const f of zeroFiles) {
        const dir = path.dirname(f);
        const ext = path.extname(f);
        const base = path.basename(f, ext);
        const candidates = fs.readdirSync(dir)
            .filter(entry => entry.startsWith(base) && entry.endsWith(ext) && entry !== path.basename(f))
            .map(entry => path.join(dir, entry))
            .filter(full => fs.statSync(full).size > 0);
        if (candidates.length > 0) {
            candidates.sort((a, b) => fs.statSync(b).size - fs.statSync(a).size);
            fs.copyFileSync(candidates[0], f);
        }
    }
    process.exit(0);
}

process.stdout.write(result.stdout || '');
process.stderr.write(result.stderr || '');
process.exit(result.status ?? 0);
