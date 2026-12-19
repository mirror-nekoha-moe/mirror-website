import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const apiDocsIndex = {
    name: 'api-docs-index',
    configureServer(server) {
        server.middlewares.use((req, res, next) => {
            if (req.url === '/docs') {
                res.writeHead(301, { Location: '/docs/' });
                res.end();
                return;
            }
            if (req.url === '/docs/') {
                req.url = '/docs/index.html';
            }
            next();
        });
    },
};

export default defineConfig({
    plugins: [react(), apiDocsIndex],
    css: {
        preprocessorOptions: {
            scss: {
                silenceDeprecations: ['import', 'global-builtin', 'color-functions'],
            },
        },
    },
    define: {
        __BUILD_DATE__: JSON.stringify(new Date().toISOString()),
    },
    resolve: {
        alias: {
            '~bootstrap': '/node_modules/bootstrap',
        }
    },
    build: {
        minify: 'esbuild',
        rollupOptions: {
            output: {
                entryFileNames: `assets/[name].js`,
                chunkFileNames: `assets/[name].js`,
                assetFileNames: `assets/[name].[ext]`,
            }
        }
    },
    server: {
        proxy: {
            '/api': 'http://localhost:30727',
        },
    }
})
