const fs = require('fs');
const path = require('path');
const { parse } = require('@babel/parser');

const jsDir = 'c:\\Users\\liyunliang\\.astrbot\\data\\plugins\\astrbot_plugin_proactive_chat\\admin\\js';

function checkSyntax(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        const stat = fs.statSync(fullPath);
        if (stat.isDirectory()) {
            checkSyntax(fullPath);
        } else if (file.endsWith('.js') || file.endsWith('.jsx')) {
            const content = fs.readFileSync(fullPath, 'utf8');
            try {
                parse(content, {
                    sourceType: 'module',
                    plugins: ['jsx']
                });
                console.log('OK: ' + fullPath);
            } catch (e) {
                console.error('ERROR: ' + fullPath);
                console.error(e.message);
            }
        }
    }
}

checkSyntax(jsDir);
