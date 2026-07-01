// Ligna AG – Offerten-Agent · Frontend (Server-Version)
const $ = s => document.querySelector(s);
const messagesEl=$('#messages'), inputEl=$('#input'), sendBtn=$('#send'),
      welcomeEl=$('#welcome'), searchBadge=$('#search-badge');

let history=[], viewLog=[], undoStack=[], offerState=null, pendingFiles=[], busy=false, password='';
const clone = o => (typeof structuredClone==='function') ? structuredClone(o) : JSON.parse(JSON.stringify(o));
const BK='ligna_session_v1';

marked.setOptions({ breaks:true, gfm:true });
const renderMd = t => DOMPurify.sanitize(marked.parse(t||''));
const escapeHtml = s => String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

// ---- Formatierung ----
function fmtCHF(n){ if(n==null||isNaN(n)) return '–'; const v=Math.round(Number(n)*100)/100;
  const p=v.toFixed(2).split('.'); p[0]=p[0].replace(/\B(?=(\d{3})+(?!\d))/g,"'"); return "CHF "+p[0]+'.'+p[1]; }
function fmtNum(n){ if(n==null||n==='') return ''; const x=Number(n); return isNaN(x)?String(n):x.toLocaleString('de-CH'); }

// ---- Init / Zugangsschutz ----
async function init(){
  try{ const cfg=await (await fetch('/api/config')).json(); if(cfg.passwordRequired) showGate(); }catch(e){}
  renderOverview(); updateUndoBtn(); loadBackup(); inputEl.focus();
}
function showGate(){
  const gate=$('#gate'); gate.hidden=false;
  $('#gate-btn').onclick=()=>{ password=$('#gate-input').value; gate.hidden=true; };
  $('#gate-input').addEventListener('keydown',e=>{ if(e.key==='Enter') $('#gate-btn').click(); });
}

// ---- JSON-Block ----
function stripJson(text){ const i=text.search(/<<<\s*OFFERTE_JSON\s*>>>/i); return i>=0? text.slice(0,i).trimEnd() : text; }
function extractOffer(text){
  const re=/<<<\s*OFFERTE_JSON\s*>>>([\s\S]*?)<<<\s*END_OFFERTE_JSON\s*>>>/i;
  const m=text.match(re); let visible=text, parsed=null;
  if(m){ visible=text.replace(m[0],'').trim();
    let raw=m[1].trim().replace(/^```json/i,'').replace(/^```/,'').replace(/```$/,'').trim();
    try{ parsed=JSON.parse(raw); }catch(e){ parsed=null; }
  } else { const i=text.search(/<<<\s*OFFERTE_JSON\s*>>>/i); if(i>=0) visible=text.slice(0,i).trim(); }
  return { visible, parsed };
}

// ---- Chat-Anzeige ----
function renderEntry(entry){
  if(welcomeEl) welcomeEl.style.display='none';
  const wrap=document.createElement('div'); wrap.className='msg '+entry.role;
  const av=document.createElement('div'); av.className='av'; av.textContent=entry.role==='user'?'Sie':'L';
  const bubble=document.createElement('div'); bubble.className='bubble';
  if(entry.role==='assistant'){ bubble.innerHTML=renderMd(entry.text); }
  else {
    if(entry.attachments&&entry.attachments.length){
      const row=document.createElement('div'); row.className='att-row';
      entry.attachments.forEach(a=>{
        if(a.kind==='image'&&a.dataUrl){ const img=document.createElement('img'); img.className='att-thumb'; img.src=a.dataUrl; img.alt=a.name; row.appendChild(img); }
        else { const chip=document.createElement('span'); chip.className='att-chip-msg'; chip.textContent=(a.kind==='image'?'🖼 ':'📄 ')+a.name; row.appendChild(chip); }
      });
      bubble.appendChild(row);
    }
    if(entry.text){ const t=document.createElement('div'); t.textContent=entry.text; bubble.appendChild(t); }
  }
  wrap.append(av,bubble); messagesEl.appendChild(wrap); scrollBottom(); return bubble;
}
function appendAssistantPlaceholder(){
  const wrap=document.createElement('div'); wrap.className='msg assistant';
  const av=document.createElement('div'); av.className='av'; av.textContent='L';
  const bubble=document.createElement('div'); bubble.className='bubble';
  bubble.innerHTML='<span class="typing dots">Agent arbeitet</span>';
  wrap.append(av,bubble); messagesEl.appendChild(wrap); scrollBottom(); return bubble;
}
function rebuildChat(){ messagesEl.innerHTML=''; if(welcomeEl) welcomeEl.style.display=viewLog.length?'none':''; viewLog.forEach(renderEntry); scrollBottom(); }
const scrollBottom=()=>{ $('#chat').scrollTop=$('#chat').scrollHeight; };

// ---- Senden (Streaming über /api/chat) ----
async function send(text){
  text=(text||'').trim();
  if((!text&&pendingFiles.length===0)||busy) return;
  pushUndo();
  busy=true; sendBtn.disabled=true;

  const atts=pendingFiles.slice();
  const userEntry={role:'user',text,attachments:atts.map(a=>({kind:a.kind,name:a.name,dataUrl:a.dataUrl}))};
  viewLog.push(userEntry); renderEntry(userEntry);

  let content;
  if(atts.length){
    content=atts.map(a=>a.kind==='image'
      ? {type:'image',source:{type:'base64',media_type:a.mediaType,data:a.data}}
      : {type:'document',source:{type:'base64',media_type:'application/pdf',data:a.data}});
    content.push({type:'text',text:text||'Bitte berücksichtige die angehängten Dateien (Fotos/Pläne) für die Offerte.'});
  } else { content=text; }
  history.push({role:'user',content});

  pendingFiles=[]; renderAttachments();
  inputEl.value=''; autoGrow();

  const bubble=appendAssistantPlaceholder();
  searchBadge.hidden=false;
  let acc='', hadError=false;

  try{
    const resp=await fetch('/api/chat',{ method:'POST', headers:{'Content-Type':'application/json'},
      body:JSON.stringify({ messages:history, password }) });

    if(resp.status===401){ bubble.innerHTML=renderMd('⚠️ Zugang verweigert. Bitte Seite neu laden und Passwort erneut eingeben.'); hadError=true; }
    else if(!resp.ok||!resp.body){ bubble.innerHTML=renderMd('⚠️ Serverfehler. Bitte später erneut versuchen.'); hadError=true; }
    else {
      const reader=resp.body.getReader(), dec=new TextDecoder(); let buf='';
      while(true){
        const {value,done}=await reader.read(); if(done) break;
        buf+=dec.decode(value,{stream:true});
        const events=buf.split('\n\n'); buf=events.pop();
        for(const block of events){
          const evType=(block.split('\n').find(l=>l.startsWith('event:'))||'').slice(6).trim();
          const dataLine=block.split('\n').find(l=>l.startsWith('data:')); if(!dataLine) continue;
          let data; try{ data=JSON.parse(dataLine.slice(5).trim()); }catch{ continue; }
          if(evType==='text'){ acc+=data.delta; bubble.innerHTML=renderMd(stripJson(acc)||'<span class="typing dots">Agent arbeitet</span>'); scrollBottom(); }
          else if(evType==='status'&&data.status==='searching'){ searchBadge.hidden=false; }
          else if(evType==='error'){ acc+='\n\n⚠️ '+data.error; hadError=true; bubble.innerHTML=renderMd(stripJson(acc)); }
        }
      }
    }
  }catch(err){ bubble.innerHTML=renderMd('⚠️ Verbindungsfehler: '+(err&&err.message?err.message:err)); hadError=true; }

  if(!hadError && acc.trim()){
    const { visible, parsed }=extractOffer(acc);
    bubble.innerHTML=renderMd(visible||'…');
    viewLog.push({role:'assistant',text:visible});
    history.push({role:'assistant',content:acc});
    if(parsed){ offerState=parsed; renderOverview(); }
    saveBackup();
  }
  searchBadge.hidden=true; busy=false; sendBtn.disabled=false; scrollBottom(); inputEl.focus();
}

// ---- Auto-Sicherung (localStorage) & Undo ----
function setSaved(state){ const el=$('#saved-ind'); el.className='saved-ind'+(state==='ok'?' ok':state==='warn'?' warn':'');
  el.title=state==='ok'?'Gesichert':state==='warn'?'Nicht gesichert':'Automatische Sicherung'; }
function serializeForStorage(){
  const liteHistory=history.map(m=>{ if(Array.isArray(m.content)){
    return {role:m.role, content:m.content.map(b=>(b.type==='image'||b.type==='document')?{type:'text',text:'[angehängte Datei – nach Wiederherstellung nicht mehr im Bildkontext]'}:b)}; } return m; });
  const liteView=viewLog.map(e=>({role:e.role,text:e.text,attachments:(e.attachments||[]).map(a=>({kind:a.kind,name:a.name}))}));
  return { v:1, history:liteHistory, viewLog:liteView, offerState, savedAt:Date.now() };
}
function saveBackup(){ try{ localStorage.setItem(BK, JSON.stringify(serializeForStorage())); setSaved('ok'); }catch(e){ setSaved('warn'); } }
function loadBackup(){ try{ const s=localStorage.getItem(BK); if(s){ const d=JSON.parse(s);
  if(d&&Array.isArray(d.viewLog)&&d.viewLog.length){ history=d.history||[]; viewLog=d.viewLog||[]; offerState=d.offerState||null; rebuildChat(); renderOverview(); setSaved('ok'); toast('Frühere Sitzung wiederhergestellt'); } } }catch(e){} }
function pushUndo(){ undoStack.push({ history:clone(history), viewLog:clone(viewLog), offerState: offerState?clone(offerState):null });
  if(undoStack.length>30) undoStack.shift(); updateUndoBtn(); }
function undo(){ if(!undoStack.length) return; const s=undoStack.pop();
  history=s.history; viewLog=s.viewLog; offerState=s.offerState; rebuildChat(); renderOverview(); updateUndoBtn(); saveBackup(); toast('Ein Schritt zurück'); }
function updateUndoBtn(){ $('#undo-btn').disabled=undoStack.length===0; }
let toastT=null;
function toast(msg){ const el=$('#toast'); el.textContent=msg; el.classList.add('show'); clearTimeout(toastT); toastT=setTimeout(()=>el.classList.remove('show'),2200); }

// ---- Totals ----
function computeTotals(s){
  const pos=(s&&s.positionen)||[]; const base=pos.reduce((a,p)=>a+(Number(p.total)||0),0);
  let zusatz=0; const zlist=((s&&s.zuschlaege)||[]).map(z=>{ let b=(Number(z.satz_prozent)>0)?base*Number(z.satz_prozent)/100:(Number(z.betrag)||0); b=Math.round(b*100)/100; zusatz+=b; return Object.assign({},z,{betrag:b}); });
  const zw=Math.round((base+zusatz)*100)/100; const satz=Number((s&&s.meta&&s.meta.mwst_satz)!=null?s.meta.mwst_satz:8.1);
  const mwst=Math.round(zw*satz/100*100)/100; return { base, zlist, zwischensumme:zw, satz, mwst, gesamt_inkl:Math.round((zw+mwst)*100)/100 };
}

// ---- Übersicht ----
function renderOverview(){
  const empty=$('#ov-empty'), content=$('#ov-content'), meta=$('#ov-meta'), doctype=$('#ov-doctype');
  const hasPos = offerState && offerState.positionen && offerState.positionen.length;
  $('#dl-pdf').disabled=!hasPos; $('#dl-xls').disabled=!hasPos; $('#dl-html').disabled=!hasPos;
  if(!offerState){ empty.hidden=false; content.hidden=true; meta.textContent='Noch keine Angaben'; doctype.textContent=''; return; }
  const m=offerState.meta||{}; doctype.textContent=m.dokumenttyp||'';
  const bits=[]; if(m.kunde)bits.push('Kunde: '+m.kunde); if(m.objekt)bits.push('Objekt: '+m.objekt); if(m.nutzungsprofil)bits.push('Profil: '+m.nutzungsprofil);
  meta.textContent=bits.length?bits.join('  ·  '):'Angaben werden ergänzt …';
  if(!hasPos){ empty.hidden=false; content.hidden=true; return; }
  empty.hidden=true; content.hidden=false;
  const t=computeTotals(offerState);
  let html='<table class="ovt"><thead><tr><th>Nr</th><th>Leistung</th><th class="num">Menge</th><th class="num">EP</th><th class="num">Total</th></tr></thead><tbody>';
  offerState.positionen.forEach((p,i)=>{
    html+='<tr class="pos-row" data-i="'+i+'"><td>'+(p.nr||(i+1))+'</td><td>'+escapeHtml(p.bezeichnung||'')+(p.gewerk?'<div class="pos-gewerk">'+escapeHtml(p.gewerk)+'</div>':'')+'</td>'+
      '<td class="num">'+fmtNum(p.menge)+' '+escapeHtml(p.einheit||'')+'</td><td class="num">'+fmtCHF(p.einheitspreis)+'</td><td class="num">'+fmtCHF(p.total)+'</td></tr>';
    const det=[]; if(p.berechnung)det.push('<b>Wie:</b> '+escapeHtml(p.berechnung)); if(p.begruendung)det.push('<b>Warum:</b> '+escapeHtml(p.begruendung)); if(p.annahmen)det.push('<b>Annahmen:</b> '+escapeHtml(p.annahmen));
    if(det.length) html+='<tr class="pos-detail" data-d="'+i+'" hidden><td></td><td colspan="4">'+det.join('<br>')+'</td></tr>';
  });
  html+='</tbody></table><div class="ov-sum">';
  html+='<div class="line"><span>Zwischensumme Arbeiten/Material</span><span>'+fmtCHF(t.base)+'</span></div>';
  t.zlist.forEach(z=>{ html+='<div class="line"><span>'+escapeHtml(z.bezeichnung||'Zuschlag')+(z.satz_prozent>0?(' ('+z.satz_prozent+'%)'):'')+'</span><span>'+fmtCHF(z.betrag)+'</span></div>'; });
  html+='<div class="line"><span>Zwischensumme exkl. MwSt</span><span>'+fmtCHF(t.zwischensumme)+'</span></div>';
  html+='<div class="line"><span>MwSt '+t.satz+'%</span><span>'+fmtCHF(t.mwst)+'</span></div>';
  html+='<div class="line grand"><span>Gesamtbetrag inkl. MwSt</span><span>'+fmtCHF(t.gesamt_inkl)+'</span></div></div>';
  const k=offerState.konditionen||{}; const notes=[];
  if(k.gueltigkeit)notes.push('Gültigkeit: '+k.gueltigkeit); if(k.garantie)notes.push(k.garantie);
  if(k.vorbehalte&&k.vorbehalte.length)notes.push('Vorbehalte: '+k.vorbehalte.join('; '));
  if(notes.length) html+='<div class="ov-note">'+escapeHtml(notes.join('  ·  '))+'</div>';
  content.innerHTML=html;
  content.querySelectorAll('.pos-row').forEach(r=>r.onclick=()=>{ const d=content.querySelector('.pos-detail[data-d="'+r.dataset.i+'"]'); if(d) d.hidden=!d.hidden; });
}

// ---- Anhänge ----
const MAX_MB=8;
function fileToBase64(file){ return new Promise((res,rej)=>{ const r=new FileReader(); r.onload=()=>res(String(r.result)); r.onerror=()=>rej(new Error('Lesefehler: '+file.name)); r.readAsDataURL(file); }); }
async function addFiles(fileList){
  for(const file of fileList){
    const isImg=file.type.startsWith('image/'), isPdf=file.type==='application/pdf';
    if(!isImg&&!isPdf){ alert('Nicht unterstützt: '+file.name+' (nur Bilder oder PDF).'); continue; }
    if(file.size>MAX_MB*1024*1024){ alert('Datei zu gross (max '+MAX_MB+' MB): '+file.name); continue; }
    try{ const dataUrl=await fileToBase64(file); const base64=dataUrl.split(',')[1];
      pendingFiles.push({name:file.name,kind:isImg?'image':'document',mediaType:isImg?file.type:'application/pdf',data:base64,dataUrl});
    }catch(e){ alert(e.message); }
  }
  renderAttachments();
}
function renderAttachments(){
  const box=$('#att-preview'); box.innerHTML='';
  pendingFiles.forEach((a,i)=>{
    const item=document.createElement('div'); item.className='att-item';
    if(a.kind==='image'){ const img=document.createElement('img'); img.src=a.dataUrl; img.alt=a.name; item.appendChild(img); }
    else { const ic=document.createElement('span'); ic.textContent='📄'; item.appendChild(ic); }
    const nm=document.createElement('span'); nm.className='nm'; nm.textContent=a.name; item.appendChild(nm);
    const rm=document.createElement('button'); rm.className='rm'; rm.textContent='×'; rm.title='Entfernen';
    rm.onclick=()=>{ pendingFiles.splice(i,1); renderAttachments(); }; item.appendChild(rm);
    box.appendChild(item);
  });
}

// ---- Export: PDF (Kunde) ----
function exportPDF(){
  if(!offerState||!offerState.positionen||!offerState.positionen.length){ alert('Noch keine Positionen vorhanden.'); return; }
  const { jsPDF }=window.jspdf; const doc=new jsPDF({unit:'mm',format:'a4'});
  const m=offerState.meta||{}, k=offerState.konditionen||{}, t=computeTotals(offerState);
  let y=16;
  doc.setFont('helvetica','bold'); doc.setFontSize(17); doc.setTextColor(35,74,64); doc.text('Ligna AG',14,y);
  doc.setFont('helvetica','normal'); doc.setFontSize(8.5); doc.setTextColor(120);
  doc.text('[Strasse Nr.] · [PLZ Ort] · UID [CHE-xxx.xxx.xxx] MWST · [Telefon] · [E-Mail] · [Web]',14,y+5);
  y+=16; doc.setFont('helvetica','bold'); doc.setFontSize(13); doc.setTextColor(30); doc.text(m.dokumenttyp||'Offerte',14,y);
  doc.setFont('helvetica','normal'); doc.setFontSize(10); doc.setTextColor(60); y+=7;
  doc.text('Kunde: '+(m.kunde||'—'),14,y); doc.text('Datum: '+(m.datum||new Date().toLocaleDateString('de-CH')),150,y);
  y+=5; doc.text('Objekt: '+(m.objekt||'—')+(m.nutzungsprofil?(' · '+m.nutzungsprofil):''),14,y);
  const body=offerState.positionen.map((p,i)=>[p.nr||(i+1),(p.bezeichnung||'')+(p.gewerk?(' ('+p.gewerk+')'):''),fmtNum(p.menge)+' '+(p.einheit||''),fmtCHF(p.einheitspreis),fmtCHF(p.total)]);
  doc.autoTable({ startY:y+4, head:[['Nr','Leistung','Menge','EP','Total']], body,
    styles:{fontSize:9,cellPadding:2.2,textColor:40}, headStyles:{fillColor:[47,93,80],textColor:255},
    columnStyles:{0:{cellWidth:10},2:{halign:'right'},3:{halign:'right'},4:{halign:'right'}}, margin:{left:14,right:14} });
  let fy=doc.lastAutoTable.finalY+6;
  const right=(label,val,bold)=>{ doc.setFont('helvetica',bold?'bold':'normal'); doc.setFontSize(bold?11:10); doc.text(label,120,fy); doc.text(val,196,fy,{align:'right'}); fy+=bold?7:5.5; };
  doc.setTextColor(40); right('Zwischensumme exkl. MwSt',fmtCHF(t.zwischensumme));
  (t.zlist||[]).forEach(z=>right((z.bezeichnung||'Zuschlag')+(z.satz_prozent>0?(' '+z.satz_prozent+'%'):''),fmtCHF(z.betrag)));
  right('MwSt '+t.satz+'%',fmtCHF(t.mwst)); doc.setTextColor(35,74,64); right('Gesamtbetrag inkl. MwSt',fmtCHF(t.gesamt_inkl),true); doc.setTextColor(60);
  fy+=3; doc.setFontSize(9);
  const cond=[]; if(k.zahlung)cond.push('Zahlung: '+k.zahlung); if(k.garantie)cond.push('Garantie: '+k.garantie); if(k.gueltigkeit)cond.push('Gültigkeit: '+k.gueltigkeit);
  if(k.vorbehalte&&k.vorbehalte.length)cond.push('Vorbehalte: '+k.vorbehalte.join('; ')); if(k.ausschluesse&&k.ausschluesse.length)cond.push('Ausschlüsse: '+k.ausschluesse.join('; '));
  cond.forEach(c=>{ const lines=doc.splitTextToSize(c,182); doc.text(lines,14,fy); fy+=lines.length*4.6; });
  fy+=2; doc.setTextColor(130); doc.setFontSize(7.5);
  doc.text(doc.splitTextToSize('Richtwerte/Kostenvoranschlag – ohne Besichtigung unverbindlich (±15%). Preise/Normen Stand der Erstellung; Teuerungsvorbehalt. Keine Rechtsberatung.',182),14,fy);
  doc.save('Offerte_LignaAG.pdf');
}

// ---- Export: Excel (intern) ----
function exportExcel(){
  if(!offerState||!offerState.positionen||!offerState.positionen.length){ alert('Noch keine Positionen vorhanden.'); return; }
  const m=offerState.meta||{}, k=offerState.konditionen||{}, t=computeTotals(offerState);
  const wb=XLSX.utils.book_new();
  const r1=[['Ligna AG – Offerte'],[m.dokumenttyp||''],['Kunde',m.kunde||''],['Objekt',m.objekt||''],['Profil',m.nutzungsprofil||''],['Datum',m.datum||new Date().toLocaleDateString('de-CH')],[],
    ['Nr','Gewerk','Leistung','Menge','Einheit','EP (CHF)','Total (CHF)']];
  offerState.positionen.forEach((p,i)=>r1.push([p.nr||(i+1),p.gewerk||'',p.bezeichnung||'',Number(p.menge)||0,p.einheit||'',Number(p.einheitspreis)||0,Number(p.total)||0]));
  r1.push([]); r1.push(['','','','','','Zwischensumme exkl. MwSt',t.zwischensumme]);
  (t.zlist||[]).forEach(z=>r1.push(['','','','','',(z.bezeichnung||'Zuschlag')+(z.satz_prozent>0?(' '+z.satz_prozent+'%'):''),z.betrag]));
  r1.push(['','','','','','MwSt '+t.satz+'%',t.mwst]); r1.push(['','','','','','Gesamt inkl. MwSt',t.gesamt_inkl]);
  const ws1=XLSX.utils.aoa_to_sheet(r1); ws1['!cols']=[{wch:5},{wch:14},{wch:40},{wch:8},{wch:8},{wch:12},{wch:13}];
  XLSX.utils.book_append_sheet(wb,ws1,'Offerte');
  const r2=[['Kalkulation & Preiserklärung (intern)'],[],
    ['Nr','Gewerk','Leistung','Menge','Einheit','EP (CHF)','Total (CHF)','Berechnung (WIE)','Begründung (WARUM)','Annahmen']];
  offerState.positionen.forEach((p,i)=>r2.push([p.nr||(i+1),p.gewerk||'',p.bezeichnung||'',Number(p.menge)||0,p.einheit||'',Number(p.einheitspreis)||0,Number(p.total)||0,p.berechnung||'',p.begruendung||'',p.annahmen||'']));
  r2.push([]); r2.push(['Zuschläge / Reserven','','','','','','','Basis','Satz/Betrag','Begründung']);
  (t.zlist||[]).forEach(z=>r2.push([z.bezeichnung||'','','','','','','',(z.satz_prozent>0?'auf Zwischensumme':'Pauschal'),(z.satz_prozent>0?(z.satz_prozent+'% = '+fmtCHF(z.betrag)):fmtCHF(z.betrag)),z.begruendung||'']));
  r2.push([]); r2.push(['Zwischensumme exkl. MwSt','','','','','','',t.zwischensumme]); r2.push(['MwSt '+t.satz+'%','','','','','','',t.mwst]); r2.push(['Gesamt inkl. MwSt','','','','','','',t.gesamt_inkl]);
  r2.push([]); r2.push(['Konditionen']); r2.push(['Zahlung',k.zahlung||'']); r2.push(['Garantie',k.garantie||'']); r2.push(['Gültigkeit',k.gueltigkeit||'']);
  r2.push(['Vorbehalte',(k.vorbehalte||[]).join('; ')]); r2.push(['Ausschlüsse',(k.ausschluesse||[]).join('; ')]);
  const ws2=XLSX.utils.aoa_to_sheet(r2); ws2['!cols']=[{wch:5},{wch:14},{wch:36},{wch:8},{wch:8},{wch:11},{wch:12},{wch:46},{wch:40},{wch:30}];
  XLSX.utils.book_append_sheet(wb,ws2,'Kalkulation & Erklärung');
  XLSX.writeFile(wb,'Kalkulation_LignaAG.xlsx');
}

// ---- Export: HTML (Kunde) ----
function exportHTML(){
  if(!offerState||!offerState.positionen||!offerState.positionen.length){ alert('Noch keine Positionen vorhanden.'); return; }
  const m=offerState.meta||{}, k=offerState.konditionen||{}, t=computeTotals(offerState); const esc=escapeHtml;
  const rows=offerState.positionen.map((p,i)=>'<tr><td>'+(p.nr||(i+1))+'</td><td>'+esc(p.bezeichnung||'')+(p.gewerk?' <span style="color:#6b746f">('+esc(p.gewerk)+')</span>':'')+'</td><td class="r">'+fmtNum(p.menge)+' '+esc(p.einheit||'')+'</td><td class="r">'+fmtCHF(p.einheitspreis)+'</td><td class="r">'+fmtCHF(p.total)+'</td></tr>').join('');
  const zusatz=(t.zlist||[]).map(z=>'<tr><td colspan="4" class="r">'+esc(z.bezeichnung||'Zuschlag')+(z.satz_prozent>0?(' ('+z.satz_prozent+'%)'):'')+'</td><td class="r">'+fmtCHF(z.betrag)+'</td></tr>').join('');
  const cond=[]; if(k.zahlung)cond.push(['Zahlung',k.zahlung]); if(k.garantie)cond.push(['Garantie',k.garantie]); if(k.gueltigkeit)cond.push(['Gültigkeit',k.gueltigkeit]);
  if(k.vorbehalte&&k.vorbehalte.length)cond.push(['Vorbehalte',k.vorbehalte.join('; ')]); if(k.ausschluesse&&k.ausschluesse.length)cond.push(['Ausschlüsse',k.ausschluesse.join('; ')]);
  const condHtml=cond.map(c=>'<div class="cond"><b>'+esc(c[0])+':</b> '+esc(c[1])+'</div>').join('');
  const doc='<!DOCTYPE html><html lang="de-CH"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Offerte – Ligna AG</title><style>'+
    'body{font-family:Inter,Arial,sans-serif;color:#1d2522;max-width:800px;margin:24px auto;padding:0 18px;line-height:1.5}'+
    '.hd{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px solid #2f5d50;padding-bottom:10px}'+
    '.logo{font-family:Georgia,serif;font-weight:700;font-size:24px;color:#234a40}.small{font-size:12px;color:#6b746f}'+
    'h1{font-size:19px;margin:18px 0 4px}.meta{font-size:14px;margin-bottom:14px}'+
    'table{border-collapse:collapse;width:100%;font-size:13.5px;margin:10px 0}th,td{border-bottom:1px solid #e4e0d8;padding:8px;text-align:left}th{background:#eaf1ee;color:#234a40}'+
    '.r{text-align:right;white-space:nowrap}.sum .l{display:flex;justify-content:flex-end;gap:18px;padding:2px 0}'+
    '.sum .grand{font-weight:700;color:#234a40;font-size:16px;border-top:2px solid #1d2522;padding-top:6px;margin-top:4px}'+
    '.cond{font-size:13px;margin:3px 0}.foot{margin-top:18px;font-size:11px;color:#8a8a8a;border-top:1px solid #e4e0d8;padding-top:8px}@media print{body{margin:0}}'+
    '</style></head><body><div class="hd"><div><div class="logo">Ligna AG</div><div class="small">[Strasse Nr.] · [PLZ Ort] · UID [CHE-xxx.xxx.xxx] MWST</div><div class="small">[Telefon] · [E-Mail] · [Web]</div></div>'+
    '<div class="small r">'+esc(m.datum||new Date().toLocaleDateString('de-CH'))+'</div></div>'+
    '<h1>'+esc(m.dokumenttyp||'Offerte')+'</h1><div class="meta"><b>Kunde:</b> '+esc(m.kunde||'—')+'<br><b>Objekt:</b> '+esc(m.objekt||'—')+(m.nutzungsprofil?' · '+esc(m.nutzungsprofil):'')+'</div>'+
    '<table><thead><tr><th>Nr</th><th>Leistung</th><th class="r">Menge</th><th class="r">EP</th><th class="r">Total</th></tr></thead><tbody>'+rows+zusatz+'</tbody></table>'+
    '<div class="sum"><div class="l"><span>Zwischensumme exkl. MwSt</span><span>'+fmtCHF(t.zwischensumme)+'</span></div>'+
    '<div class="l"><span>MwSt '+t.satz+'%</span><span>'+fmtCHF(t.mwst)+'</span></div>'+
    '<div class="l grand"><span>Gesamtbetrag inkl. MwSt</span><span>'+fmtCHF(t.gesamt_inkl)+'</span></div></div>'+
    '<div style="margin-top:14px">'+condHtml+'</div>'+
    '<div class="foot">Richtwerte/Kostenvoranschlag – ohne Besichtigung unverbindlich (±15%). Preise/Normen Stand der Erstellung; Teuerungsvorbehalt. Schweizer Hochdeutsch. Keine Rechtsberatung.</div></body></html>';
  const blob=new Blob([doc],{type:'text/html;charset=utf-8'}); const url=URL.createObjectURL(blob);
  const a=document.createElement('a'); a.href=url; a.download='Offerte_LignaAG.html'; a.click(); URL.revokeObjectURL(url);
}

// ---- Bindings ----
sendBtn.onclick=()=>send(inputEl.value);
inputEl.addEventListener('keydown',e=>{ if(e.key==='Enter'&&!e.shiftKey){ e.preventDefault(); send(inputEl.value);} });
function autoGrow(){ inputEl.style.height='auto'; inputEl.style.height=Math.min(inputEl.scrollHeight,140)+'px'; }
inputEl.addEventListener('input',autoGrow);
document.querySelectorAll('.chip').forEach(c=>c.onclick=()=>send(c.dataset.msg));
$('#attach').onclick=()=>$('#file-input').click();
$('#file-input').onchange=(e)=>{ addFiles(e.target.files); e.target.value=''; };
const chatEl=$('#chat');
['dragover','dragenter'].forEach(ev=>chatEl.addEventListener(ev,e=>e.preventDefault()));
chatEl.addEventListener('drop',e=>{ e.preventDefault(); if(e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files.length) addFiles(e.dataTransfer.files); });
inputEl.addEventListener('paste',e=>{ const imgs=[...(e.clipboardData&&e.clipboardData.items||[])].filter(i=>i.type.startsWith('image/')).map(i=>i.getAsFile()).filter(Boolean); if(imgs.length) addFiles(imgs); });
$('#dl-pdf').onclick=exportPDF; $('#dl-html').onclick=exportHTML; $('#dl-xls').onclick=exportExcel;
$('#undo-btn').onclick=undo;
$('#ov-toggle').onclick=()=>{ const ov=$('#overview'); ov.classList.toggle('collapsed'); $('#ov-toggle').textContent=ov.classList.contains('collapsed')?'▴':'▾'; };
$('#new-chat').onclick=()=>{ if(viewLog.length && !confirm('Neue Offerte starten? Die aktuelle Sitzung wird verworfen.')) return;
  history=[]; pendingFiles=[]; offerState=null; viewLog=[]; undoStack=[]; renderAttachments(); renderOverview(); rebuildChat(); updateUndoBtn();
  try{ localStorage.removeItem(BK); }catch(e){} setSaved('ok'); inputEl.focus(); };

init();
