import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import tailwind from '@tailwindcss/vite'

// Keep the export portable, including when opened as a local file.
export default defineConfig({
  base: './',
  plugins: [
    tailwind(),
    {
      name: 'license-files',
      generateBundle() {
        for (const path of ['LICENSE', 'docs/licenses/shadcn-admin-LICENSE', 'docs/licenses/shadcn-ui-LICENSE']) {
          const fileName = 'licenses/' + (path === 'LICENSE' ? 'cloud-train' : path.split('/').pop()) + '.txt'
          this.emitFile({ type: 'asset', fileName, source: readFileSync(path, 'utf8') })
        }
      },
    },
    {
      name: 'offline-page',
      enforce: 'post',
      generateBundle(_, files) {
        const html = files['index.html']
        if (html?.type !== 'asset') return
        let page = String(html.source)
        for (const [path, file] of Object.entries(files)) {
          if (file.type === 'chunk') {
            page = page.replace(
              /<script [^>]*src="[^>]+><[/]script>/,
              () => '<script type="module">' + file.code + '</script>',
            )
          } else if (path.endsWith('.css')) {
            page = page.replace(/<link [^>]*stylesheet[^>]*>/, () => '<style>' + file.source + '</style>')
          } else continue
          delete files[path]
        }
        html.source = page
      },
    },
  ],
  build: { modulePreload: false, target: 'es2020' },
})
