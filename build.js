// PROTOTYPE - NOT FOR PRODUCTION — junta config.js + src/*.js num index.html único
const fs = require('fs'), path = require('path');
const dir = __dirname, src = path.join(dir, 'src');
const files = fs.readdirSync(src).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
let js = fs.readFileSync(path.join(dir, 'config.js'), 'utf8') + '\n';
js += '{\n' + files.map(f => '// ==== ' + f + ' ====\n' + fs.readFileSync(path.join(src, f), 'utf8').replace(/^'use strict';\n/m, '')).join('\n') + '\n}\n';
const shell = fs.readFileSync(path.join(src, 'shell.html'), 'utf8');
const out = shell.replace('<!--SCRIPTS-->', () => '<script>\n\'use strict\';\n' + js + '</script>');
fs.writeFileSync(path.join(dir, 'index.html'), out);
console.log('index.html', out.length, 'bytes,', out.split('\n').length, 'lines');
