const fs = require('fs');
const path = require('path');
const glob = require('glob');

const SCRIPT_TAG = '<script src="/dashboard-console-capture.js"></script>';
const COMMENT_MARKER = '<!-- Console capture script for dashboard debugging -->';

function injectScript() {
  // Find all HTML files in .next/static and .next/server
  const htmlFiles = [
    ...glob.sync('.next/**/*.html'),
    ...glob.sync('out/**/*.html') // For static export
  ];

  console.log(`Found ${htmlFiles.length} HTML files to process`);

  htmlFiles.forEach(filePath => {
    try {
      let content = fs.readFileSync(filePath, 'utf8');
      
      // Skip if script already injected
      if (content.includes('dashboard-console-capture.js')) {
        return;
      }

      // Inject script in head section
      if (content.includes('</head>')) {
        content = content.replace(
          '</head>',
          `  ${COMMENT_MARKER}\n  ${SCRIPT_TAG}\n</head>`
        );
        
        fs.writeFileSync(filePath, content);
        console.log(`✓ Injected console capture script into ${filePath}`);
      }
    } catch (error) {
      console.error(`✗ Failed to process ${filePath}:`, error.message);
    }
  });

  console.log('Console capture script injection completed');
}

// Run if called directly
if (require.main === module) {
  injectScript();
}

module.exports = injectScript;