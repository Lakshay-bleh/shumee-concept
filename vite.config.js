import {defineConfig} from 'vite'
// source lives in src/, the built page lands in the repo root so Pages serves "/" from main
export default defineConfig({base:'./',server:{port:5294,strictPort:true},build:{outDir:'../',emptyOutDir:false,assetsDir:'assets',assetsInlineLimit:4096,modulePreload:{polyfill:false}}})
