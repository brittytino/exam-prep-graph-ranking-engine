import fs from 'fs';
import path from 'path';

const apiDir = 'app/api';

function walk(dir) {
  let files = fs.readdirSync(dir);
  for (const file of files) {
    let fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      walk(fullPath);
    } else if (file === 'route.ts') {
      fixFile(fullPath);
    }
  }
}

function fixFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let changed = false;

  // Ensure handleError is imported
  if (content.includes('catch (error)') && !content.includes('handleError')) {
    if (content.includes('import { ok, fail } from "@/src/common/http"')) {
      content = content.replace('import { ok, fail } from "@/src/common/http"', 'import { ok, fail, handleError } from "@/src/common/http"');
      changed = true;
    } else if (content.includes('import { ok } from "@/src/common/http"')) {
      content = content.replace('import { ok } from "@/src/common/http"', 'import { ok, handleError } from "@/src/common/http"');
      changed = true;
    } else if (content.includes('import { fail } from "@/src/common/http"')) {
      content = content.replace('import { fail } from "@/src/common/http"', 'import { fail, handleError } from "@/src/common/http"');
      changed = true;
    }
  }

  // Replace catch blocks
  const catchRegex = /} catch \(error\) \{[\s\S]+?\}/g;
  content = content.replace(catchRegex, (match) => {
    // If it's already using handleError or a complex block we might want to skip, 
    // but here we want to enforce it.
    if (match.includes('handleError')) return match;
    
    // Extract fallback message if possible
    let fallback = "An unexpected error occurred";
    if (match.includes('return fail(')) {
      const failMatch = match.match(/return fail\(\s*["'](.+?)["']/);
      if (failMatch) fallback = failMatch[1];
    }
    
    changed = true;
    return `} catch (error) {\n    return handleError(error, "${fallback}");\n  }`;
  });

  if (changed) {
    fs.writeFileSync(filePath, content);
    console.log(`Fixed ${filePath}`);
  }
}

walk(apiDir);
