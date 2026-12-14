import ts from 'typescript';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(fs.existsSync('src/legacy/App.original.tsx')?'src/legacy/App.original.tsx':'src/App.tsx','utf8');
const data=source.slice(source.indexOf('const GITHUB'),source.indexOf('// Online artwork:'));
const js=ts.transpile(data+'\nJSON.stringify({GITHUB,LINKEDIN,INSTAGRAM,EMAIL,WHATSAPP_NUMBER,skills,skillDetails,creativeProjects,editingTools,experiences,resourceLinks,inspirations})',{target:ts.ScriptTarget.ES2023});
fs.writeFileSync('docs/experience/home-content.json',JSON.stringify(JSON.parse(vm.runInNewContext(js)),null,2));
fs.writeFileSync('docs/experience/home-copy-verbatim.txt',data+'\n\n'+source.slice(source.indexOf('    <SceneChapter id="home"'),source.indexOf('\nexport default function App')));
