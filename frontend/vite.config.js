import { defineConfig } from 'vite';
import { viteStaticCopy } from 'vite-plugin-static-copy';
import tailwindcss from '@tailwindcss/vite'

const cesiumSource = 'node_modules/cesium/Build/Cesium';
const cesiumBaseUrl = 'cesiumStatic';

export default defineConfig({
    define: {
        CESIUM_BASE_URL: JSON.stringify(`/${cesiumBaseUrl}`), // Define global constant CESIUM_BASE_URL in JavaScript (needed by CesiumJS)
    },
    base: '/',
    plugins: [
        tailwindcss(),
        viteStaticCopy({
            targets: [
                // Strip base is used to remove the folders from cesiumSource
                // Example
                // Without stripBase: 'cesiumStatic/node_modules/cesium/Build/Cesium/ThirdParty/**'
                // With stripBase:    'cesiumStatic/ThirdParty/**'
                {
                    src: `${cesiumSource}/ThirdParty`,
                    dest: cesiumBaseUrl,
                    rename: {stripBase: 4}
                },
                {
                    src: `${cesiumSource}/Workers`,
                    dest: cesiumBaseUrl,
                    rename: {stripBase: 4}
                },
                {
                    src: `${cesiumSource}/Assets`,
                    dest: cesiumBaseUrl,
                    rename: {stripBase: 4}
                },
                {
                    src: `${cesiumSource}/Widgets`,
                    dest: cesiumBaseUrl,
                    rename: {stripBase: 4}
                },
            ],
        }),
    ],
    server: {
        host: true, // list on any interface, for develop purposes this is okay
        port: 5173,
        strictPort: true, // Fail to start when port is busy

        // Watch for file changes every 300ms. Docker bind-mounts in Windows or MacOS can be iffy.
        watch: {
            usePolling: true,
            interval: 300,
        },

        proxy: {
           // This will forward all requests starting with '/api' to the Spring Boot server.
          '/api': {
              target: 'http://host.docker.internal:8080', // Spring Boot server on host machine, ran by the IDE
              rewrite: (path) => path.replace(/^\/api/, '') // Remove '/api' prefix
          }
        }
    }
});