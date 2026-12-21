import {buildSync} from 'esbuild';
buildSync({entryPoints:['scripts/quiz-smoke.jsx'],platform:'node',packages:'external',outfile:'node_modules/quiz-test.cjs',bundle:true});
await import('../node_modules/quiz-test.cjs');
