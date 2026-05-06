const fs = require('fs');

const inputPath = 'C:\\Users\\jawad\\.gemini\\antigravity\\brain\\07ac9f89-ad2a-4df8-999a-3cc9c20657d1\\.system_generated\\logs\\overview.txt';
const outputPath = 'c:\\Users\\jawad\\vibebuilder\\interaction_history.md';

try {
  const lines = fs.readFileSync(inputPath, 'utf8').split('\n').filter(Boolean);

  let md = '# Interaction History\n\n';

  lines.forEach(line => {
    try {
      const data = JSON.parse(line);
      const date = new Date(data.created_at).toLocaleString();
      md += `## [${date}] ${data.source} (${data.type})\n\n`;
      if (data.content) {
        md += `${data.content}\n\n`;
      }
      if (data.tool_calls) {
          md += `**Tools Used:**\n`;
          data.tool_calls.forEach(tc => {
              md += `- \`${tc.name}\`: ${tc.args.toolSummary || tc.args.toolAction || '{}'}\n`;
          });
          md += '\n';
      }
      md += '---\n\n';
    } catch (e) {
      // Line not strictly JSON or parsing error, we can skip or append as raw
    }
  });

  fs.writeFileSync(outputPath, md);
  console.log('Successfully generated interaction_history.md');
} catch (err) {
  console.error('Error generating history:', err);
}
