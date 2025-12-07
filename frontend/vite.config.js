import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3001,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/api/, ''),
        configure: (proxy, _options) => {
          proxy.on('error', (err, _req, _res) => {
            // Map error codes to user-friendly descriptions
            let errorDescription = 'Unknown proxy error occurred';
            
            if (err.code === 'ECONNREFUSED') {
              errorDescription = 'Backend server connection refused - The backend server is not running on port 3000. Please start the backend server.';
            } else if (err.code === 'ETIMEDOUT') {
              errorDescription = 'Connection timeout - The backend server took too long to respond. Please check if the server is running and accessible.';
            } else if (err.code === 'ENOTFOUND') {
              errorDescription = 'Host not found - Unable to resolve the backend server hostname. Please check your network connection.';
            } else if (err.code === 'ECONNRESET') {
              errorDescription = 'Connection reset - The backend server closed the connection unexpectedly. The server may have crashed or restarted.';
            } else if (err.code === 'EHOSTUNREACH') {
              errorDescription = 'Host unreachable - Cannot reach the backend server. Please check your network connection and server status.';
            } else if (err.code === 'EADDRINUSE') {
              errorDescription = 'Address already in use - Port 3000 is already occupied by another process. Please free the port or change the backend port.';
            } else if (err.message) {
              errorDescription = `Proxy error: ${err.message}`;
            }
            
            console.error(`❌ [Vite Proxy Error] ${errorDescription}`);
            console.error(`   Error Code: ${err.code || 'N/A'}`);
            console.error(`   Error Details:`, err);
          });
          proxy.on('proxyReq', (proxyReq, req, _res) => {
            console.log('Sending Request to the Target:', req.method, req.url);
          });
          proxy.on('proxyRes', (proxyRes, req, _res) => {
            console.log('Received Response from the Target:', proxyRes.statusCode, req.url);
          });
        },
      },
    },
  },
});

