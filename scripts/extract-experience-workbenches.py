from pathlib import Path
import re
root=Path('src/experience');root.mkdir(exist_ok=True)
# Extract working tool logic, omitting the former hub, motion layers and styles.
s=Path('src/ToolsHub.tsx').read_text(encoding='utf-8')
s="import {useEffect,useRef,useState} from 'react'\nimport QRCode from 'qrcode'\nimport WhatsAppProfileTool from './WhatsAppProfileTool'\n"+s[s.index("type ToolId="):s.index('export default function ToolsHub')]
s=s.replace('const cards:', 'export const cards:').replace("const cap=(s:string)=>s.charAt(0).toUpperCase()+s.slice(1)", '')
s+='''
function StudioSelect({children,...props}:React.SelectHTMLAttributes<HTMLSelectElement>){return <select {...props}>{children}</select>}
export default function ToolWorkbench({id}:{id:string}){return <>{id==='image'&&<ImageStudio/>}{id==='qr'&&<QRTool/>}{id==='color'&&<ColorTool/>}{id==='password'&&<PasswordTool/>}{id==='whatsapp'&&<WhatsAppProfileTool/>}</>}
'''
(root/'ToolWorkbench.tsx').write_text(s,encoding='utf-8')
for name in ['SessionPage','RenderDeploy','CloudDeploy','DeploymentHub','PluginCatalog']:
 s=Path('src/'+name+'.tsx').read_text(encoding='utf-8')
 s=re.sub(r"import .*?(?:ConnectionGraphic|useSessionMotion|ThemeToggle).*?\n",'',s)
 s=re.sub(r"import ['\"].*?\.css['\"]\s*\n",'',s)
 s=s.replace("from './session-deployment'","from '../session-deployment'").replace("from './community-plugins.json'","from '../community-plugins.json'")
 s=re.sub(r'\s*useSessionMotion\(\)', '',s)
 s=re.sub(r'type Props\s*=\s*\{[^\n]+\}\s*', '',s)
 s=s.replace('({ theme, themePreference, onToggleTheme }: Props)','()').replace('({host,theme,themePreference,onToggleTheme}:Props)',"({host}:{host:'heroku'|'koyeb'})")
 s=re.sub(r'<header\b.*?</header>','',s,flags=re.S)
 s=re.sub(r'<footer\b.*?</footer>','',s,flags=re.S)
 s=re.sub(r'<ConnectionGraphic\s*/>','',s)
 s=s.replace(' data-theme={theme}','')
 s=re.sub(r'<div className="as-session-glow"[^>]*/>','',s)
 # The new ASLNS document supplies the hero; retain only functional content.
 s=re.sub(r'<div className="as-(?:session|render)-heading">.*?</div>','',s,flags=re.S)
 (root/(name+'.tsx')).write_text(s,encoding='utf-8')
s=Path('src/tools/WhatsAppProfileTool.tsx').read_text(encoding='utf-8');s=re.sub(r"import ['\"].*?\.css['\"]\s*\n",'',s)
(root/'WhatsAppProfileTool.tsx').write_text(s,encoding='utf-8')
