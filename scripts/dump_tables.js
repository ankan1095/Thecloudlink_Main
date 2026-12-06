import fs from 'fs';

const res = JSON.parse(fs.readFileSync('qa/finale_evidence/finale_audit_results.json', 'utf8'));

['360', '390', '412', '1440'].forEach(vp => {
  console.log(`\n### Viewport: ${res.viewports[vp].name}`);
  console.log('| Step | ScrollY | Fwd Scale | Rev Scale | Fwd Rotate | Rev Rotate | Fwd Opacity | Rev Opacity | Stage Top | Status |');
  console.log('| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |');
  const fw = res.viewports[vp].forward;
  const rv = res.viewports[vp].reverse;
  for (let i = 0; i < fw.length; i++) {
    const isPinned = Math.abs(fw[i].stageTop) < 2 || i === fw.length - 1;
    console.log(`| ${i} | ${fw[i].scrollY}px | ${fw[i].scale.toFixed(3)} | ${rv[i].scale.toFixed(3)} | ${fw[i].rotate} | ${rv[i].rotate} | ${fw[i].copyOpacity.toFixed(3)} | ${rv[i].copyOpacity.toFixed(3)} | ${fw[i].stageTop}px | ${isPinned ? 'PINNED' : 'FLOW'} |`);
  }
});

