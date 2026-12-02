/**
 * generate-amplify-rewrites.mjs
 *
 * Escanea el output estático generado por `nuxt generate` (.amplify-hosting/static/)
 * y actualiza las reglas compartidas de Amplify solo desde la rama production.
 *
 * Ejecutar DESPUÉS de `nuxt generate`.
 * Uso: node scripts/generate-amplify-rewrites.mjs
 *
 * La rama production requiere AMPLIFY_APP_ID en el entorno de Amplify.
 */

import { execFileSync } from 'node:child_process'
import fs from 'fs'
import path from 'path'

const staticDir = path.resolve('.amplify-hosting/static')

if (!fs.existsSync(staticDir)) {
  console.error(`❌ Directorio no encontrado: ${staticDir}`)
  console.error('   Asegúrate de ejecutar "nuxt generate" antes de este script.')
  process.exit(1)
}

/**
 * Recorre recursivamente el directorio estático y devuelve todas las rutas
 * que contienen un archivo index.html (rutas navegables del sitio).
 */
function findIndexHtmlRoutes(dir, base = '') {
  const routes = []
  const entries = fs.readdirSync(dir, { withFileTypes: true })

  for (const entry of entries) {
    if (!entry.isDirectory()) continue

    const subDir = path.join(dir, entry.name)
    const subRoute = `${base}/${entry.name}`

    if (fs.existsSync(path.join(subDir, 'index.html'))) {
      routes.push(subRoute)
    }

    // Recursivo para rutas anidadas (/resources/use-cases, etc.)
    routes.push(...findIndexHtmlRoutes(subDir, subRoute))
  }

  return routes
}

const routes = findIndexHtmlRoutes(staticDir)
console.log(`📄 ${routes.length} rutas encontradas en ${staticDir}`)

const rootRewrite = fs.existsSync(path.join(staticDir, 'index.html'))
  ? [{ source: '/', target: '/index.html', status: '200' }]
  : []

// 301 redirects: blog -> blog.residelia.com (deben ir PRIMERO)
const blogRedirects = [
  { source: '/blog',        target: 'https://blog.residelia.com/',       status: '301' },
  { source: '/blog/<*>',    target: 'https://blog.residelia.com/<*>',    status: '301' },
  { source: '/en/blog',     target: 'https://blog.residelia.com/en/',    status: '301' },
  { source: '/en/blog/<*>', target: 'https://blog.residelia.com/en/<*>', status: '301' },
]

// 301 redirects: university -> academy.residelia.com
const universityRedirects = [
  { source: '/university',        target: 'https://academy.residelia.com',        status: '301' },
  { source: '/university/<*>',    target: 'https://academy.residelia.com/<*>',    status: '301' },
  { source: '/en/university',     target: 'https://academy.residelia.com/en/',    status: '301' },
  { source: '/en/university/<*>', target: 'https://academy.residelia.com/en/<*>', status: '301' },
]

const rules = [
  ...blogRedirects,
  ...universityRedirects,
  ...rootRewrite,
  ...routes.flatMap(route => [
    { source: `${route}/`, target: route, status: '301' },
    { source: route, target: `${route}/index.html`, status: '200' },
  ]),
  // Safety net: rutas sin extensión no prerendered.
  // Regex excluye assets estáticos con extensión (.css, .js, .png…).
  { source: '</^[^.]+$/>', target: '/[*]/index.html', status: '200' },
]

const branch = process.env.AWS_BRANCH
if (!branch) {
  const outFile = 'amplify-rewrites.json'
  fs.writeFileSync(outFile, JSON.stringify(rules, null, 2))
  console.log(`📄 ${rules.length} reglas guardadas en ${outFile}`)
  process.exit(0)
}

if (branch !== 'production') {
  console.log(`ℹ️  La rama ${branch} comparte las reglas publicadas por production.`)
  process.exit(0)
}

const appId = process.env.AMPLIFY_APP_ID
if (!appId) {
  console.error('❌ AMPLIFY_APP_ID es necesario para publicar las reglas de production.')
  process.exit(1)
}

try {
  execFileSync(
    'aws',
    ['amplify', 'update-app', '--app-id', appId, '--custom-rules', JSON.stringify(rules)],
    { stdio: ['ignore', 'ignore', 'inherit'] },
  )
  console.log(`✅ ${rules.length} reglas de rewrite actualizadas en Amplify (app: ${appId})`)
} catch {
  console.error('❌ No se pudieron actualizar las reglas de Amplify. Se cancela el despliegue.')
  process.exit(1)
}
