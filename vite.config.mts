import { existsSync, statSync } from 'node:fs';
import path from 'path';
import rollupEsbuild from 'rollup-plugin-esbuild';
import rollupExternals from 'rollup-plugin-node-externals';
import { defineConfig } from 'vite';

import react from '@vitejs/plugin-react';

import nodecg from './vite-plugin-nodecg.mts';

const extensionPathAlias = {
    name: 'extension-path-alias',
    resolveId(source: string) {
        if (!source.startsWith('@/')) return null;

        // Check if file just exists
        let resolvedPath = path.resolve(process.cwd(), 'src', source.replace(/^@\//, ""));
        let stats = statSync(resolvedPath, { throwIfNoEntry: false });
        if (stats && stats.isFile()) return resolvedPath;
        if (stats && stats.isDirectory()) resolvedPath = path.join(resolvedPath, "index");  // If directory, look at index
        
        // Find extension for which file exists
        const extensions = ['.ts', '.tsx', '.mjs', '.js', '.mts', '.jsx', '.json'];
        const ext = extensions.find(e => statSync(resolvedPath + e)?.isFile());
        return ext ? resolvedPath + ext : resolvedPath;
    }
};

export default defineConfig({
    clearScreen: true,
    server: {
        port: 9091
    },
    plugins: [
        nodecg({
            server: {
                port: 9091
            },
            bundleName: "wasd",
            graphics: "./src/*/graphics/**/*.graphic.tsx",
            dashboard: "./src/*/dashboard/**/*.dashboard.tsx",
            template: {
                dashboard: "./src/common/dashboard.template.html",
                graphics: "./src/common/graphic.template.html",
            },
            extension: {
                input: "./src/index.ts",
                plugins: [extensionPathAlias, rollupEsbuild(), rollupExternals()],
            }
        }),
        react(),
    ],
    resolve: {
        alias: {
            "@": path.resolve(process.cwd(), "./src")
        }
    }
});