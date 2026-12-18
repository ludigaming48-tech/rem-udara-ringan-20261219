import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
const serveUrl = await bundle({entryPoint: 'src/index.ts'});
const comp = await selectComposition({serveUrl, id: 'Preview'});
const frames = [75,150,480,640,1340,1630,1770,1860]; const names=[1,2,4,5,11,12,14,15];
for (let i = 0; i < frames.length; i++) {
  await renderStill({composition: comp, serveUrl, output: `../still/t${String(names[i]).padStart(2,'0')}.png`, frame: frames[i], chromiumOptions: {gl: 'swangle'}});
  console.log('still', i + 1);
}
