// Makes the version in package.json installable from GitHub, without npm:
// builds, tests, and pushes only the finished package to the `release` branch with a tag.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const run = (cmd, args, cwd = root) => execFileSync(cmd, args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }).trim();
const git = (...args) => run('git', args);
const { version } = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')), tag = `v${version}`;
const stop = (why) => { console.error(why); process.exit(1); };
if (git('status', '--porcelain')) stop('Commit your changes first');
if (git('ls-remote', '--tags', 'origin', tag)) stop(`${tag} already exists. Raise the version in package.json`);

run('npm', ['run', 'build']);
run('npm', ['test']);
const dir = mkdtempSync(join(tmpdir(), 'blobfolk-'));
const [{ filename }] = JSON.parse(run('npm', ['pack', '--json', '--pack-destination', dir]));
run('tar', ['-xzf', filename], dir);
const pkg = join(dir, 'package'), json = JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8'));
// Nothing to build or install on the other side.
delete json.scripts; delete json.devDependencies;
writeFileSync(join(pkg, 'package.json'), `${JSON.stringify(json, null, 2)}\n`);

const inPkg = (...args) => run('git', [`--git-dir=${git('rev-parse', '--absolute-git-dir')}`, `--work-tree=${pkg}`, ...args], pkg);
process.env.GIT_INDEX_FILE = join(dir, 'index');
inPkg('add', '-A', '-f', '.');
const tree = inPkg('write-tree');
delete process.env.GIT_INDEX_FILE;
const last = git('ls-remote', '--heads', 'origin', 'release').split(/\s/)[0];
if (last) git('fetch', '-q', 'origin', 'release');
const commit = git('commit-tree', tree, ...(last ? ['-p', last] : []), '-m', `${tag}, built from ${git('rev-parse', '--short', 'HEAD')}`);
git('tag', tag, commit);
git('push', '-q', 'origin', `${commit}:refs/heads/release`, tag);
// The website shows the last version people can install.
try { run('gh', ['workflow', 'run', 'site.yml']); } catch { console.warn('Run the "Site" workflow on GitHub to show the new version on the website'); }
console.log(`Released ${tag}\nInstall it: pnpm add github:bgonzalezfractal/blobfolk#${tag}`);
