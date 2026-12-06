import { createRequire } from "node:module";

import { build } from "esbuild";

const require = createRequire(import.meta.url);

await build({
  entryPoints: ["src/server.ts"],
  outfile: "dist/index.js",
  bundle: true,
  platform: "node",
  format: "cjs",
  target: "node20",
  sourcemap: true,
  packages: "external",
  plugins: [
    {
      name: "bundle-shared-workspace",
      setup(build) {
        build.onResolve({ filter: /^@omgtv\/shared(?:\/.*)?$/ }, (args) => ({
          path: require.resolve(args.path),
        }));
      },
    },
  ],
});
