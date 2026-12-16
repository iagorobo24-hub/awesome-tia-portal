import { execFileSync } from 'node:child_process';
import { SITE_URL } from '../src/lib/paths.js';
execFileSync('python',['scripts/seo_sitemap.py','--site',SITE_URL,...process.argv.slice(2)],{stdio:'inherit'});
