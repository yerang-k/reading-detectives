import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// JS·CSS를 HTML 한 파일에 모두 넣어 빌드합니다.
// → dist/index.html을 더블클릭(file://)해도 바로 열립니다.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), viteSingleFile()],
});
