import {designs} from './design-catalog.mjs';
import {fontStacks,palettes,motifs,renderEditions,renderDocument,sample,resolveDesign} from './design-studio.mjs';
import {zipText} from './export.mjs';
const $=id=>document.getElementById(id);
function fill(id,items){const el=$(id);for(const [v,label] of items){const o=document.createElement('option');o.value=v;o.textContent=label;el.append(o);}}
fill('designId',designs.map(d=>[d.id,`${d.group} | ${d.name}`]));$('designId').value='violet-arc';
fill('designMotif',[['default','Template default'],...motifs.map(x=>[x,x])]);fill('designFont',[['default','Role and script default'],...Object.keys(fontStacks).map(x=>[x,x])]);fill('designPalette',Object.keys(palettes).map(x=>[x,x]));
const options=()=>({id:$('designId').value,channel:$('designChannel').value,motif:$('designMotif').value,font:$('designFont').value,palette:$('designPalette').value,language:$('designLanguage').value,paper:$('designPaper').value});
function update(){try{const s=resolveDesign({...options(),theme:$('designEdition').value==='dark'?'dark':'light'});$('designStatus').textContent=`${s.name} | ${s.fontStack} | ${s.motif}. ${s.notices.join(' ')}`;}catch(e){$('designStatus').textContent=e.message;}}
for(const id of ['designId','designMotif','designFont','designPalette','designChannel','designEdition','designLanguage','designPaper'])$(id).addEventListener('change',update);update();
function save(name,bytes,type){const u=URL.createObjectURL(new Blob([bytes],{type}));const a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
function output(text,prefix,exact){const v=renderEditions(text,{...options(),exact},$('designEdition').value);if(v.length===1)save(`${prefix}-${v[0].theme}.html`,v[0].html,'text/html;charset=utf-8');else save(`${prefix}-light-dark.zip`,zipText(v.map(x=>[`${prefix}-${x.theme}.html`,x.html])),'application/zip');}
$('designSample').onclick=()=>{try{output(sample,'fictional-preview');}catch(e){$('designStatus').textContent=e.message;}};
// Existing application owns the review gate. It calls this function only after a current successful review.
export function exportApprovedVisual(text,exact){output(text,'reviewed-layout',exact);}
