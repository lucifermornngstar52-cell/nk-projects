/* ═══ РЕАЛИСТИЧНЫЕ ЦИФЕРБЛАТЫ ДЛЯ МИНИ-ИГР ═══
   Перекрашивает любые SVG-часы на странице: металлический корпус,
   кремовый циферблат, стальные стрелки, латунная ось. */
(function(){
  var NS='http://www.w3.org/2000/svg';

  function gradDefs(svg){
    var defs=svg.querySelector('defs');
    if(!defs){ defs=document.createElementNS(NS,'defs'); svg.insertBefore(defs,svg.firstChild); }
    var id=(svg.id||'clk');
    var names={bez:id+'_bez',dial:id+'_dial',steel:id+'_steel',hub:id+'_hub'};
    if(!defs.querySelector('#'+names.bez)){
      defs.insertAdjacentHTML('beforeend',
        '<radialGradient id="'+names.bez+'" cx="35%" cy="26%" r="85%">'+
          '<stop offset="0%" stop-color="#6d5c46"/><stop offset="45%" stop-color="#3b3025"/><stop offset="100%" stop-color="#17120e"/></radialGradient>'+
        '<radialGradient id="'+names.dial+'" cx="42%" cy="32%" r="80%">'+
          '<stop offset="0%" stop-color="#fdf8ee"/><stop offset="68%" stop-color="#efe4cf"/><stop offset="100%" stop-color="#d8c8ac"/></radialGradient>'+
        '<linearGradient id="'+names.steel+'" x1="0" y1="0" x2="0" y2="1">'+
          '<stop offset="0%" stop-color="#9a9284"/><stop offset="50%" stop-color="#3e3931"/><stop offset="100%" stop-color="#726a5d"/></linearGradient>'+
        '<linearGradient id="'+names.hub+'" x1="0" y1="0" x2="0" y2="1">'+
          '<stop offset="0%" stop-color="#e8cb7c"/><stop offset="100%" stop-color="#a3843a"/></linearGradient>');
    }
    return names;
  }

  function paint(svg){
    if(!svg || !svg.getAttribute('viewBox')) return;
    var vb=(svg.getAttribute('viewBox')||'').trim().split(/[\s,]+/).map(Number);
    if(vb.length<4 || !vb[2]) return;
    var cx=vb[0]+vb[2]/2, cy=vb[1]+vb[3]/2;
    var circles=[].slice.call(svg.querySelectorAll('circle'));
    var dial=null,maxR=0;
    circles.forEach(function(c){
      if(c.getAttribute('data-bez')==='1') return;   // наш корпус не считаем циферблатом
      var r=parseFloat(c.getAttribute('r')||0);
      if(r>maxR){maxR=r;dial=c;}
    });
    if(!dial || maxR < vb[2]*0.28) return;   // это не циферблат — не трогаем
    var g=gradDefs(svg);

    // корпус под циферблатом
    var prev=dial.previousElementSibling;
    if(!(prev && prev.getAttribute && prev.getAttribute('data-bez')==='1')){
      var bez=document.createElementNS(NS,'circle');
      bez.setAttribute('cx',cx); bez.setAttribute('cy',cy);
      bez.setAttribute('r',maxR+5);
      bez.setAttribute('fill','url(#'+g.bez+')');
      bez.setAttribute('data-bez','1');
      dial.parentNode.insertBefore(bez,dial);
    }
    dial.setAttribute('fill','url(#'+g.dial+')');
    dial.setAttribute('stroke','#b5a488');
    dial.setAttribute('stroke-width','2');
    dial.removeAttribute('filter');

    // стрелки и деления
    [].slice.call(svg.querySelectorAll('line')).forEach(function(ln){
      var sw=parseFloat(ln.getAttribute('stroke-width')||1);
      var id=(ln.id||'').toLowerCase();
      var isHand = sw>=4 || /hr|mn|sec|hour|min|hand/.test(id);
      if(isHand){
        // сплошные цвета: градиент на вертикальной линии не отрисовывается
        if(/sec|second|^g\d*sc$/.test(id)) ln.setAttribute('stroke','#a5372e');
        else if(/hr|hour/.test(id) || sw>=7) ln.setAttribute('stroke','#2b2620');
        else ln.setAttribute('stroke','#5c554b');
        ln.removeAttribute('filter');
        if(sw<4) ln.setAttribute('stroke-width','4');
        ln.setAttribute('stroke-linecap','round');
      }else{
        ln.setAttribute('stroke','#4a3d30');
        if(sw>2) ln.setAttribute('stroke-width','2');
      }
    });

    // цифры и подписи
    [].slice.call(svg.querySelectorAll('text')).forEach(function(t){
      t.setAttribute('fill','#3a3026');
      t.setAttribute('font-family','Georgia, serif');
    });

    // ось и мелкие кружки
    circles.forEach(function(c){
      var r=parseFloat(c.getAttribute('r')||0);
      if(r>0 && r<maxR*0.16){
        c.setAttribute('fill','url(#'+g.hub+')');
        c.setAttribute('stroke','#6b5620');
        c.removeAttribute('filter');
      }
    });

    // плашки цифрового времени
    [].slice.call(svg.querySelectorAll('rect')).forEach(function(rc){
      var w=parseFloat(rc.getAttribute('width')||0);
      if(w>0 && w<maxR*1.2){
        rc.setAttribute('fill','#f6ecd8');
        rc.setAttribute('stroke','#b5a488');
      }
    });

    svg.setAttribute('data-solid','1');
  }

  function paintAll(){ [].slice.call(document.querySelectorAll('svg')).forEach(paint); }

  // следим за перерисовкой часов внутри игр
  var counts=new WeakMap();
  setInterval(function(){
    [].slice.call(document.querySelectorAll('svg')).forEach(function(svg){
      var n=svg.querySelectorAll('*').length;
      if(counts.get(svg)!==n){ counts.set(svg,n); paint(svg); }
    });
  },600);

  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',function(){setTimeout(paintAll,200);});
  else setTimeout(paintAll,200);
  setTimeout(paintAll,900);
  window.solidifyClocks=paintAll;
})();
