import {defineConfig} from 'vite'
// version 2 (preview): source in src-v2/, built into v2/ so the first version at "/" stays exactly as it was
export default defineConfig({base:'./',server:{port:5294,strictPort:true},build:{outDir:'../v2',emptyOutDir:true,assetsDir:'assets',assetsInlineLimit:4096,modulePreload:{polyfill:false}}})
