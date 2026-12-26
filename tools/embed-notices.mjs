// Keep license notices with the single-file viewer when it is copied offline.
// This appends an inert HTML comment; it does not alter the scene or UI.
import fs from 'node:fs/promises'

const path = 'dist/index.html'
const html = await fs.readFile(path, 'utf8')
const inventory = await fs.readFile('THIRD_PARTY_NOTICES.md', 'utf8')
const files = (await fs.readdir('licenses')).filter(name => name.endsWith('.txt')).sort()
const notices = [await fs.readFile('LICENSE', 'utf8'), inventory]
for (const name of files) {
  notices.push(`\n===== ${name} =====\n${await fs.readFile(`licenses/${name}`, 'utf8')}`)
}
const body = notices.join('\n')
if (/-->|--!>|<!--/.test(body)) throw new Error('Unexpected HTML comment delimiter in license notices')
if (html.includes('EQUATION_TREE_THIRD_PARTY_NOTICES')) throw new Error('Build a fresh HTML file before embedding notices')
await fs.writeFile(path, html + '\n<!-- EQUATION_TREE_THIRD_PARTY_NOTICES\n' + body + '\n-->\n')
