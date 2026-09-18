import { Generator, getConfig } from '@tanstack/router-generator';

const ROOT = process.cwd();
const footer = [
	"import type { getRouter } from './router.tsx'\nimport type { createStart } from '@tanstack/react-start'\ndeclare module '@tanstack/react-start' {\n  interface Register {\n    ssr: true\n    router: Awaited<ReturnType<typeof getRouter>>\n  }\n}",
];
const config = getConfig({ routeTreeFileFooter: footer }, ROOT);
const generator = new Generator({ config, root: ROOT });
await generator.run();
console.log('done');
