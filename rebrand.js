const fs = require('fs');
const path = require('path');

const IGNORE_DIRS = ['.git', 'node_modules', '.next', 'out', 'dist', 'build', '.turbo'];
const IGNORE_EXTS = ['.png', '.jpg', '.jpeg', '.gif', '.ico', '.pdf', '.tsbuildinfo'];

function walkDir(dir, callback) {
    if (!fs.existsSync(dir)) return;
    const files = fs.readdirSync(dir);
    for (let f of files) {
        if (IGNORE_DIRS.includes(f)) continue;
        const dirPath = path.join(dir, f);
        const stat = fs.statSync(dirPath);
        if (stat.isDirectory()) {
            walkDir(dirPath, callback);
        } else {
            if (IGNORE_EXTS.includes(path.extname(f).toLowerCase())) continue;
            callback(dirPath);
        }
    }
}

let modifiedCount = 0;

walkDir('.', (filePath) => {
    try {
        let content = fs.readFileSync(filePath, 'utf8');
        let newContent = content;
        
        // Exact case replacements
        newContent = newContent.replace(/Qubra/g, 'Qubra');
        newContent = newContent.replace(/qubra/g, 'qubra');
        newContent = newContent.replace(/QUBRA/g, 'QUBRA');
        
        if (content !== newContent) {
            fs.writeFileSync(filePath, newContent, 'utf8');
            modifiedCount++;
            console.log(`Modified: ${filePath}`);
        }
    } catch (e) {
        console.error(`Error processing ${filePath}: ${e.message}`);
    }
});

console.log(`Total files modified: ${modifiedCount}`);
