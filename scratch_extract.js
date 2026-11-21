const fs = require('fs');
const path = require('path');

const script8 = fs.readFileSync(path.join(process.env.TEMP, 'script_8.js'), 'utf8');
const parts = script8.split('\"');

// Let's find the full text of the prompt
for (let i = 0; i < parts.length; i++) {
  if (parts[i].includes("Advanced Liquid Glassmorphism 2.0")) {
    console.log(`=== FULL PROMPT AT PART ${i} ===\n`);
    const unescaped = parts[i]
      .replace(/\\n/g, '\n')
      .replace(/\\"/g, '"')
      .replace(/\\'/g, "'")
      .replace(/\\\\/g, '\\')
      .replace(/\\u003c/g, '<')
      .replace(/\\u003e/g, '>');
    console.log(unescaped);
    fs.writeFileSync(path.join(process.env.TEMP, 'chatgpt_full_prompt.md'), unescaped);
    break;
  }
}
