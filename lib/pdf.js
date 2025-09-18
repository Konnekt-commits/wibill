export function buildDoc(state){
  const items = state.items?.length ? state.items : [];
  const body = [
    [{ text:'Article', style:'th' }, { text:'Description', style:'th' }, { text:'Qté', style:['th','right'] }, { text:'Prix', style:['th','right'] }, { text:'Total', style:['th','right'] }]
  ];
  if(items.length===0){
    body.push([{ text:'Aucun article', colSpan:5, alignment:'center', margin:[0,12], color:'#6a737c' }, {},{},{},{}]);
  }else{
    for(const it of items){
      body.push([{ text: it.name || '', bold:true },{ text: it.desc || '', color:'#6a737c' },{ text: String(it.qty||0), alignment:'right' },{ text: fmtEUR(it.price||0), alignment:'right' },{ text: fmtEUR((it.qty||0)*(it.price||0)), alignment:'right' }]);
    }
  }
  return {
    pageSize:'A4', pageMargins:[32,36,32,36], defaultStyle:{ font:'Roboto', fontSize:11 },
    styles:{ h1:{ fontSize:16, bold:true, margin:[0,0,0,2] }, meta:{ color:'#6a737c' }, th:{ fillColor:'#f5f7fb', bold:true }, right:{ alignment:'right' } },
    content:[
      { columns:[ [{ text:'RG WEB CONSULTING', style:'h1' },{ text:'Facturation', style:'meta' }],
        [{ text:`Facture #${state.number||1}`, alignment:'right', bold:true },
         { text:`Date : ${state.dateText||''}`, style:'meta', alignment:'right' },
         { text:`Échéance : ${state.dueText||''}`, style:'meta', alignment:'right' }] ] },
      { columns:[
        [{ text:'Vendeur', bold:true, margin:[0,10,0,2] }, { table:{ widths:['*'], body:[[ { text:'Votre société\n10 rue Exemple\n75000 Paris, France' } ]] }, layout:'lightHorizontalLines' }],
        [{ text:'Client', bold:true, margin:[0,10,0,2] }, { table:{ widths:['*'], body:[[ { text: clientBlock(state) } ]] }, layout:'lightHorizontalLines' }]
      ]},
      { table:{ headerRows:1, widths:['*','*',44,64,64], body }, layout:'lightHorizontalLines', margin:[0,12,0,0] },
      { margin:[0,10,0,0], columns:[ { width:'*', text: state.notes ? ('Remarques : '+state.notes) : '' },
        { width:240, table:{ widths:['*','auto'], body:[[ 'Sous-total', fmtEUR(state.subtotal||0) ],[ 'Remise', fmtEUR(state.discount||0) ],[ { text:'Total TTC', bold:true }, { text: fmtEUR(state.total||0), bold:true } ]] }, layout:'lightHorizontalLines' } ] }
    ]
  };
}
export function fmtEUR(n){ return new Intl.NumberFormat('fr-FR',{ style:'currency', currency:'EUR' }).format(Number(n||0)); }
export function clientBlock(state){
  if(!state.client) return '—'; const c = state.client;
  const lines = [c.name, c.address, c.email, c.vat ? ('TVA : '+c.vat) : ''].filter(Boolean);
  return lines.join('\n');
}