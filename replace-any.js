const fs = require('fs');
const path = require('path');

const walkSync = (dir, filelist = []) => {
  if (!fs.existsSync(dir)) return filelist;
  fs.readdirSync(dir).forEach(file => {
    const dirFile = path.join(dir, file);
    if (fs.statSync(dirFile).isDirectory()) {
      if (!dirFile.includes('node_modules') && !dirFile.includes('.next')) {
        filelist = walkSync(dirFile, filelist);
      }
    } else {
      if (dirFile.endsWith('.ts') || dirFile.endsWith('.tsx')) {
        filelist.push(dirFile);
      }
    }
  });
  return filelist;
};

const dirsToSearch = [
  path.join(__dirname, 'ranko-api', 'src'),
  path.join(__dirname, 'ranko-api', 'app'),
  path.join(__dirname, 'ranko-web', 'app'),
  path.join(__dirname, 'ranko-web', 'features'),
  path.join(__dirname, 'ranko-web', 'components'),
  path.join(__dirname, 'ranko-web', 'lib'),
  path.join(__dirname, 'ranko-web', 'hooks'),
];

let totalReplaced = 0;

dirsToSearch.forEach(dir => {
  const files = walkSync(dir);
  files.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');
    const originalContent = content;
    
    // Patterns to replace safely
    content = content.replace(/\(e: any\)/g, '(e: unknown)');
    content = content.replace(/\(err: any\)/g, '(err: unknown)');
    content = content.replace(/data: any/g, 'data: unknown');
    content = content.replace(/config: any/g, 'config: unknown');
    content = content.replace(/meta: any/g, 'meta: unknown');
    content = content.replace(/<any\[\]>/g, '<unknown[]>');
    content = content.replace(/: any\[\]/g, ': unknown[]');
    content = content.replace(/<any,/g, '<unknown,');
    content = content.replace(/step1: any, step2: any, step3: any/g, 'step1: unknown, step2: unknown, step3: unknown');
    content = content.replace(/progress: any/g, 'progress: unknown');
    content = content.replace(/result: any/g, 'result: unknown');
    content = content.replace(/\(old: any\)/g, '(old: unknown)');
    content = content.replace(/\(response: any\)/g, '(response: unknown)');
    content = content.replace(/Razorpay: any/g, 'Razorpay: unknown');
    content = content.replace(/\(progress: any\)/g, '(progress: unknown)');
    content = content.replace(/\(r: any\)/g, '(r: unknown)');
    content = content.replace(/as any/g, 'as unknown');
    content = content.replace(/: any\)/g, ': unknown)');
    content = content.replace(/: any;/g, ': unknown;');
    content = content.replace(/z\.any\(\)/g, 'z.unknown()');
    
    if (content !== originalContent) {
      fs.writeFileSync(file, content, 'utf8');
      totalReplaced++;
    }
  });
});

console.log(`Replaced 'any' in ${totalReplaced} files.`);
