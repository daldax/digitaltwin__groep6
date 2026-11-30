import { defineConfig } from 'vite';

export default defineConfig({
    server: {
        host: true, // list on any interface, for develop purposes this is okay
        port: 5173,
        strictPort: true // Fail to start when port is busy
    },

    // Watch for file changes every 300ms. Docker bind-mounts in Windows or MacOS can be iffy.
    watch: {
        usePolling: true,
        interval: 300,
    },
});