const fs = require('fs');
const path = require('path');

const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const style = read('style.css');
const files = ['js/audio.js', 'js/sprites.js', 'js/maps.js', 'js/battle.js', 'js/game.js'];
const bundle = files.map(read).join('\n;\n');

if (bundle.includes('</script')) throw new Error('bundle contains </script> - cannot inline safely');
if (style.includes('</style')) throw new Error('style contains </style> - cannot inline safely');

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>NATHAN'S TRIP: 3 Worlds</title>
<style>
${style}
</style>
</head>
<body>
<div id="wrap">
  <canvas id="game" width="256" height="224"></canvas>
  <div id="hint">Arrows/WASD move &nbsp;|&nbsp; Z or Enter: confirm/talk &nbsp;|&nbsp; X: cancel / field menu &nbsp;|&nbsp; M: mute</div>
</div>
<script>
${bundle}
</script>
</body>
</html>
`;

fs.writeFileSync(path.join(__dirname, 'index.html'), html);
console.log('Built single-file index.html (' + html.length + ' bytes)');
