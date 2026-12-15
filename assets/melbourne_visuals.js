/* Melbourne visual insights: display-only charts derived from existing dashboard data. */
(function () {
  'use strict';

  function value(raw) {
    if (raw === null || raw === undefined || String(raw).trim() === '') return null;
    const n = Number(String(raw).replace(/[%*]/g, '').trim());
    return Number.isFinite(n) ? n : null;
  }

  function text(raw) {
    return String(raw === undefined || raw === null ? '' : raw)
      .replace(/[&<>"']/g, function (c) {
        return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
      });
  }

  function outs(raw) {
    const match = String(raw === undefined ? '' : raw).match(/^(\d+)\.([012])$/);
    return match ? Number(match[1]) * 3 + Number(match[2]) : null;
  }

  function total(rows, field) {
    if (!rows.length) return null;
    const vals = rows.map(function (r) { return value(r[field]); });
    return vals.some(function (v) { return v === null; })
      ? null : vals.reduce(function (a, b) { return a + b; }, 0);
  }

  function bar(label, amount, scale, displayed, alternate, performance) {
    if (!Number.isFinite(amount)) return '';
    const width = Math.max(0, Math.min(100, 100 * amount / Math.max(scale, 0.001)));
    const kind = alternate ? ' vis-muted-fill' :
      performance === 'better' ? ' vis-better-fill' :
      performance === 'worse' ? ' vis-worse-fill' :
      performance === 'equal' ? ' vis-muted-fill' : '';
    return '<div class="vis-bar-row"><span class="vis-label">' + text(label) +
      '</span><span class="vis-track" aria-hidden="true"><span class="vis-fill' + kind +
      '" style="width:' + width.toFixed(1) + '%"></span></span>' +
      '<strong class="vis-number">' + text(displayed) + '</strong></div>';
  }

  function card(title, explanation, body, full, centered) {
    return '<section class="card vis-card' + (full ? ' vis-full' : '') + (centered ? ' vis-centered-leaders' : '') + '">' +
      '<h3>' + text(title) + '</h3><p class="muted">' + text(explanation) + '</p>' +
      body + '</section>';
  }

  // Baseball-style rates display .255 and .729 rather than 0.255 and 0.729.
  function displayRate(amount, digits, baseballRate) {
    const result = amount.toFixed(digits);
    return baseballRate && result.startsWith('0.') ? result.slice(1) : result;
  }

  function paired(label, melbourne, pooled, digits, baseballRate) {
    if (melbourne === null || pooled === null || pooled <= 0) {
      return '<p class="muted">This comparison needs more verified team-level data.</p>';
    }
    const scale = Math.max(melbourne, pooled) * 1.07;
    return '<div class="vis-comparison"><h4>' + text(label) + '</h4>' +
      bar('Melbourne', melbourne, scale, displayRate(melbourne, digits, baseballRate), false) +
      bar('League', pooled, scale, displayRate(pooled, digits, baseballRate), true) + '</div>';
  }

  function peopleRows(rows, metric, limit, extras, ascending) {
    const eligible = rows
      .filter(function (r) {
        return !r['Team Total'] && Number.isFinite(value(r[metric])) && extras.qualifies(r);
      })
      .slice()
      .sort(function (a, b) {
        const diff = ascending ? value(a[metric]) - value(b[metric]) : value(b[metric]) - value(a[metric]);
        return diff || String(a.Player).localeCompare(String(b.Player));
      })
      .slice(0, limit);
    const leagueValue = extras.leagueValue;
    const hasLeague = Number.isFinite(leagueValue);
    const amounts = eligible.map(function (p) { return value(p[metric]); });
    if (hasLeague) amounts.push(leagueValue);
    const scale = (amounts.length ? Math.max.apply(null, amounts) : 1) * 1.07 || 1;
    let result = eligible.length ? eligible.map(function (p) {
      const amount = value(p[metric]);
      // Qualified hitters: OPS above League is green. Qualified pitchers:
      // ERA below League is green. Worse results are red, ties are gray.
      const performance = hasLeague
        ? (amount === leagueValue ? 'equal' :
          ((ascending ? amount < leagueValue : amount > leagueValue) ? 'better' : 'worse'))
        : null;
      return bar(String(p.Player) + ' · ' + extras.sample(p), amount, scale,
        displayRate(amount, extras.decimals, extras.baseballRate), false, performance);
    }).join('') : '<p class="muted">No players currently meet this qualification threshold.</p>';
    if (hasLeague) {
      result += '<div class="vis-league-row">' +
        bar('League ' + metric, leagueValue, scale,
          displayRate(leagueValue, extras.decimals, extras.baseballRate), true) + '</div>';
    }
    return result;
  }

  // Cumulative hit-type breakdowns; no ball-flight or spray coordinates are implied.
  const hitKinds = [
    { key: 'single', short: '1B', title: 'Singles' },
    { key: 'double', short: '2B', title: 'Doubles' },
    { key: 'triple', short: '3B', title: 'Triples' },
    { key: 'homeRun', short: 'HR', title: 'Home Runs' }
  ];

  function hitCounts(row) {
    const hits = value(row.H);
    const doubles = value(row['2B']);
    const triples = value(row['3B']);
    const homeRuns = value(row.HR);
    if ([hits, doubles, triples, homeRuns].some(function (v) {
      return v === null || v < 0 || !Number.isInteger(v);
    })) return null;
    const singles = hits - doubles - triples - homeRuns;
    if (singles < 0) return null;
    return { hits: hits, single: singles, double: doubles, triple: triples, homeRun: homeRuns };
  }

  function hitSegments(counts, denominator) {
    if (!counts || !denominator) return '';
    return hitKinds.map(function (type) {
      const count = counts[type.key];
      if (count === 0) return '';
      return '<span class="vis-hit-segment vis-hit-' + type.key +
        '" style="width:' + (count * 100 / denominator).toFixed(3) +
        '%" title="' + text(type.title + ': ' + count) + '"></span>';
    }).join('');
  }

  function hitLegend(counts) {
    return '<div class="vis-hit-legend">' + hitKinds.map(function (type) {
      const count = counts[type.key];
      return '<span><i class="vis-hit-key vis-hit-' + type.key +
        '"></i><strong>' + text(type.short) + '</strong> ' + text(count) +
        ' <span class="muted">(' + (count * 100 / counts.hits).toFixed(1) +
        '%)</span></span>';
    }).join('') + '</div>';
  }

  function renderHitBreakdown(teamRow) {
    const counts = hitCounts(teamRow);
    if (!counts || counts.hits === 0) {
      return '<p class="muted">No valid team hit breakdown is available.</p>';
    }
    return '<p class="vis-hit-summary"><strong>' + text(counts.hits) +
      ' Hits</strong> · ' + text(counts.single + counts.double + counts.triple + counts.homeRun) +
      ' Recorded by Hit Type</p>' +
      '<div class="vis-hit-track vis-hit-team" role="img" aria-label="' +
      text(hitKinds.map(function (type) { return type.title + ': ' + counts[type.key]; }).join(', ')) +
      '">' + hitSegments(counts, counts.hits) + '</div>' + hitLegend(counts) +
      '<p class="muted">Singles = Total Hits − Doubles − Triples − Home Runs.</p>';
  }

  function renderHitLeaders(batters) {
    const players = batters
      .filter(function (r) { return !r['Team Total']; })
      .map(function (r) { return { row: r, counts: hitCounts(r) }; })
      .filter(function (r) { return r.counts && r.counts.hits > 0; })
      .sort(function (a, b) {
        return b.counts.hits - a.counts.hits ||
          String(a.row.Player).localeCompare(String(b.row.Player));
      }).slice(0, 8);
    if (!players.length) return '<p class="muted">No player hits are currently available.</p>';
    const maxHits = players[0].counts.hits;
    return '<div class="vis-hit-players">' + players.map(function (p) {
      const player = String(p.row.Player);
      const pa = value(p.row.PA);
      const name = player + (pa === null ? '' : ' · ' + pa + ' PA');
      return '<div class="vis-hit-player"><span class="vis-hit-player-name">' +
        text(name) + '</span><span class="vis-hit-track" role="img" aria-label="' +
        text(player + ': ' + p.counts.hits + ' hits; ' +
          hitKinds.map(function (kind) { return kind.title + ': ' + p.counts[kind.key]; }).join(', ')) +
        '">' + hitSegments(p.counts, maxHits) + '</span><strong class="vis-number">' +
        text(p.counts.hits) + ' H</strong></div>';
    }).join('') + '</div><div class="vis-hit-legend vis-hit-legend-compact">' +
    hitKinds.map(function (type) {
      return '<span><i class="vis-hit-key vis-hit-' + type.key +
        '"></i>' + text(type.short) + '</span>';
    }).join('') + '</div>';
  }


  // Additional display-only scouting visuals. Source statistics are never mutated.
  function renderScoutingVisuals(d, root, minPa, minOuts, playerGames, games) {
    const allBat = (d.melbourne.batting || []).concat((d.opponents || {}).batting || []);
    const allPit = (d.melbourne.pitching || []).concat((d.opponents || {}).pitching || []);
    const teams = Array.from(new Set(allBat.concat(allPit).map(r => r.Team).filter(Boolean)))
      .sort((a,b) => a === 'Melbourne' ? -1 : b === 'Melbourne' ? 1 : a.localeCompare(b));
    const wrap = document.createElement('section');
    wrap.className = 'vis-full vis-scouting';
    wrap.innerHTML = '<div class="card vis-scouting-controls"><h3>Player Scouting Visuals</h3>' +
      '<p class="muted">Select Melbourne or an uploaded opponent. Charts use the latest supplied cumulative player statistics, not a full-league database.</p>' +
      '<div class="toolbar"><label>Team <select id="visScoutingTeam">' +
      teams.map(t => '<option value="' + text(t) + '">' + text(t) + '</option>').join('') +
      '</select></label><label><input type="checkbox" id="visScoutingSmall"> Include Small Samples</label></div>' +
      '<p class="muted" id="visScoutingCoverage"></p></div><div class="vis-grid" id="visScoutingCharts"></div>';
    root.insertBefore(wrap, root.firstChild);
    const teamSelect = wrap.querySelector('#visScoutingTeam');
    const small = wrap.querySelector('#visScoutingSmall');
    const charts = wrap.querySelector('#visScoutingCharts');
    const coverage = wrap.querySelector('#visScoutingCoverage');

    function fmtIP(n) { return Math.floor(n/3) + '.' + (n%3); }
    function rate(n, decimals, baseball) { return displayRate(n, decimals, baseball); }
    function matrix(rows, spec) {
      if (!rows.length) return '<p class="muted">No eligible players with both metrics available.</p>';
      const W=620,H=350,L=58,R=26,T=28,B=58, PW=W-L-R,PH=H-T-B;
      function axisMax(max, step) { return Math.max(step, Math.ceil((max+step*.08)/step)*step); }
      const xmax=axisMax(Math.max(spec.xref,...rows.map(r=>r.x)),spec.xstep);
      const ymax=axisMax(Math.max(spec.yref,...rows.map(r=>r.y)),spec.ystep);
      const px=x=>L+x/xmax*PW, py=y=>T+PH-y/ymax*PH;
      const xr=px(spec.xref),yr=py(spec.yref);
      let svg='<svg class="vis-matrix-svg" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+text(spec.title)+'">';
      const zones = [
        [L,T,xr-L,yr-T,spec.zones[0],spec.colors[0]],
        [xr,T,L+PW-xr,yr-T,spec.zones[1],spec.colors[1]],
        [L,yr,xr-L,T+PH-yr,spec.zones[2],spec.colors[2]],
        [xr,yr,L+PW-xr,T+PH-yr,spec.zones[3],spec.colors[3]]
      ];
      zones.forEach(z=>{svg+='<rect x="'+z[0]+'" y="'+z[1]+'" width="'+z[2]+'" height="'+z[3]+'" fill="'+z[5]+'" opacity=".09"/>';});
      const xTick=spec.xstep*Math.max(1,Math.ceil(xmax/spec.xstep/8));
      const yTick=spec.ystep*Math.max(1,Math.ceil(ymax/spec.ystep/7));
      for(let x=0;x<=xmax+1e-8;x+=xTick){
        svg+='<line x1="'+px(x)+'" x2="'+px(x)+'" y1="'+T+'" y2="'+(T+PH)+'" stroke="#dce5e9"/><text x="'+px(x)+'" y="'+(T+PH+19)+'" text-anchor="middle" class="vis-matrix-tick">'+text(spec.xfmt(x))+'</text>';
      }
      for(let y=0;y<=ymax+1e-8;y+=yTick){
        svg+='<line x1="'+L+'" x2="'+(L+PW)+'" y1="'+py(y)+'" y2="'+py(y)+'" stroke="#dce5e9"/><text x="'+(L-8)+'" y="'+(py(y)+4)+'" text-anchor="end" class="vis-matrix-tick">'+text(spec.yfmt(y))+'</text>';
      }
      svg+='<line x1="'+xr+'" x2="'+xr+'" y1="'+T+'" y2="'+(T+PH)+'" stroke="#607985" stroke-dasharray="5 4"/><line x1="'+L+'" x2="'+(L+PW)+'" y1="'+yr+'" y2="'+yr+'" stroke="#607985" stroke-dasharray="5 4"/>';
      svg+='<path d="M'+L+' '+T+' V'+(T+PH)+' H'+(L+PW)+'" fill="none" stroke="#607985"/>';
      svg+='<text x="'+(L+PW/2)+'" y="'+(H-10)+'" text-anchor="middle" class="vis-matrix-axis">'+text(spec.xlabel)+'</text><text transform="translate(16 '+(T+PH/2)+') rotate(-90)" text-anchor="middle" class="vis-matrix-axis">'+text(spec.ylabel)+'</text>';
      // Point labels use a separate numbered key. Labels are displaced only when
      // overlapping, with leader lines to the true coordinate; points never move.
      const placed=[];
      rows.forEach((r,i)=>{
        const x=px(r.x),y=py(r.y),idx=i+1, col=spec.pointColor(r);
        const label=idx+'. '+r.name+' | '+spec.xlabel+': '+spec.xfmt(r.x)+' | '+spec.ylabel+': '+spec.yfmt(r.y)+' | '+r.sample+(r.limited?' | Small Sample':'');
        let lx=x+9,ly=y-10;
        const candidates=[[9,-10],[-9,-10],[9,16],[-9,16],[22,-19],[-22,-19],[22,24],[-22,24],[0,-30],[0,33],[37,-10],[-37,12]];
        for(const c of candidates){const a=Math.max(L+9,Math.min(L+PW-9,x+c[0])),b=Math.max(T+9,Math.min(T+PH-9,y+c[1]));if(!placed.some(p=>Math.hypot(p[0]-a,p[1]-b)<20)){lx=a;ly=b;break;}}
        placed.push([lx,ly]);
        svg+='<g><title>'+text(label)+'</title><line x1="'+x+'" y1="'+y+'" x2="'+lx+'" y2="'+ly+'" stroke="'+col+'" opacity=".65"/><circle cx="'+x+'" cy="'+y+'" r="5" fill="'+col+'" stroke="#fff" stroke-width="1.2" '+(r.limited?'opacity=".6"':'')+'/><circle cx="'+lx+'" cy="'+ly+'" r="8" fill="#fff" stroke="'+col+'" stroke-width="1"/><text x="'+lx+'" y="'+(ly+3.4)+'" text-anchor="middle" font-size="9" font-weight="700" fill="#244c60">'+idx+'</text></g>';
      });
      svg+='</svg>';
      const legend='<div class="vis-zone-legend">'+spec.zones.map((z,i)=>'<span><i style="background:'+spec.colors[i]+'"></i>'+text(z)+'</span>').join('')+'</div>';
      const key='<div class="scroll vis-matrix-key"><table><thead><tr><th>#</th><th>Player</th><th>'+text(spec.xlabel)+'</th><th>'+text(spec.ylabel)+'</th><th>Sample</th></tr></thead><tbody>'+rows.map((r,i)=>'<tr><td>'+(i+1)+'</td><td>'+text(r.name)+(r.limited?' <span class="muted">(Limited)</span>':'')+'</td><td>'+text(spec.xfmt(r.x))+'</td><td>'+text(spec.yfmt(r.y))+'</td><td>'+text(r.sample)+'</td></tr>').join('')+'</tbody></table></div>';
      return legend+svg+key+'<p class="muted">'+text(spec.note)+'</p>';
    }
    function distribution(rows) {
      const players=rows.map(r=>({r,c:hitCounts(r)})).filter(p=>p.c&&p.c.hits>0)
        .sort((a,b)=>b.c.hits-a.c.hits||String(a.r.Player).localeCompare(String(b.r.Player)));
      if(!players.length)return '<p class="muted">No valid player hit distributions available.</p>';
      const legend='<div class="vis-hit-legend">'+hitKinds.map(k=>'<span><i class="vis-hit-key vis-hit-'+k.key+'"></i>'+text(k.title)+'</span>').join('')+'</div>';
      const bars=players.map(p=>'<div class="vis-dist-row"><div class="vis-dist-label"><strong>'+text(p.r.Player)+'</strong><span class="muted">'+text(p.c.hits)+' H · '+text(p.r.PA===undefined||value(p.r.PA)===null?'PA Unknown':p.r.PA+' PA')+'</span></div><div class="vis-hit-track vis-dist-track" role="img" aria-label="'+text(hitKinds.map(k=>k.title+': '+p.c[k.key]).join(', '))+'">'+hitKinds.map(k=>{const n=p.c[k.key],pct=n/p.c.hits*100;return n?'<span class="vis-hit-segment vis-hit-'+k.key+'" style="width:'+pct.toFixed(4)+'%" title="'+text(k.title+': '+n+' ('+pct.toFixed(1)+'%)')+'">'+(pct>=9?n:'')+'</span>':'';}).join('')+'</div><div class="vis-dist-counts">'+hitKinds.map(k=>'<span>'+text(k.short)+' <strong>'+p.c[k.key]+'</strong></span>').join('')+'</div></div>').join('');
      return legend+bars+'<p class="muted">Bars show the percentage of each player’s hits by type, not batted-ball direction. Singles are derived from total hits less extra-base hits. Invalid or missing hit components and zero-hit rows are excluded.</p>';
    }
    function draw(){
      const team=teamSelect.value, isMel=team==='Melbourne', include=small.checked;
      const paMin=isMel?minPa:10, outMin=isMel?minOuts:9;
      const b=allBat.filter(r=>r.Team===team&&!r['Team Total']),p=allPit.filter(r=>r.Team===team&&!r['Team Total']);
      const bValid=b.filter(r=>value(r.PA)!==null&&value(r.PA)>0&&(include||value(r.PA)>=paMin));
      const pValid=p.filter(r=>outs(r.IP)!==null&&outs(r.IP)>0&&(include||outs(r.IP)>=outMin));
      const hitters=bValid.map(r=>({name:String(r.Player),x:value(r['BB%']),y:value(r.ISO),sample:r.PA+' PA',limited:value(r.PA)<paMin})).filter(r=>r.x!==null&&r.y!==null&&r.x>=0&&r.y>=0).sort((a,b)=>a.name.localeCompare(b.name));
      const pitchers=pValid.map(r=>({name:String(r.Player),x:value(r['BB/9']),y:value(r['K/9']),sample:r.IP+' IP',limited:outs(r.IP)<outMin})).filter(r=>r.x!==null&&r.y!==null&&r.x>=0&&r.y>=0).sort((a,b)=>a.name.localeCompare(b.name));
      coverage.textContent=(isMel?playerGames+' of '+games+' official Melbourne game boxes supplied. ':'Opponent data may cover fewer games than the official ladder. ')+(include?'Small samples included and marked in the key. ':'Qualified players only: ')+paMin+' PA for batting; '+fmtIP(outMin)+' IP for pitching.';
      const hspec={title:'Hitter Profile Matrix',xlabel:'BB%',ylabel:'ISO',xref:12.5,yref:.2,xstep:5,ystep:.1,xfmt:n=>n.toFixed(1)+'%',yfmt:n=>rate(n,3,true),zones:['Power Hitters','Power + Patience','Lower ISO / BB%','Patient Hitters'],colors:['#b68b41','#218a55','#c45b55','#4389c0'],pointColor:r=>r.y>=.2?(r.x>=12.5?'#218a55':'#b68b41'):(r.x>=12.5?'#4389c0':'#c45b55'),note:'Illustrative reference lines: 12.5% BB% and .200 ISO. These are fixed coaching guides, not measured league averages.'};
      const pspec={title:'Pitcher Command Matrix',xlabel:'BB/9',ylabel:'K/9',xref:5,yref:6,xstep:2,ystep:3,xfmt:n=>n.toFixed(2),yfmt:n=>n.toFixed(2),zones:['High K / Low BB','High K / High BB','Low K / Low BB','Low K / High BB'],colors:['#218a55','#b68b41','#4389c0','#c45b55'],pointColor:r=>r.y>=6?(r.x<5?'#218a55':'#b68b41'):(r.x<5?'#4389c0':'#c45b55'),note:'Illustrative reference lines: 5.00 BB/9 and 6.00 K/9. Evaluate ERA, WHIP and sample size alongside command; high strikeouts alone do not establish effectiveness.'};
      charts.innerHTML=card('Hitter Profile Matrix','Plate Discipline vs. Power · '+team,matrix(hitters,hspec),false)+
        card('Pitcher Command Matrix','Strikeout Ability vs. Walk Prevention · '+team,matrix(pitchers,pspec),false)+
        card('Player Hit Distribution','Hit-Type Composition · '+team,distribution(bValid),true);
    }
    teamSelect.addEventListener('change',draw);small.addEventListener('change',draw);draw();

    // Coaching observations from the documented Player Tendencies report;
    // unknown cells are intentionally not inferred from a lack of source data.
    const usage=[
      ['Taylor Perrett','Primary',''],
      ['Angus Saggers','','Primary'],
      ['Joey White','Regular','Regular'],
      ['Max Saggers','Some','Regular'],
      ['Charles Chislett','Some','Regular'],
      ['Simon Fitzmaurice','','Recent'],
      ['Henry Mcintyre','','Limited'],
      ['Blake Mitchell','','Limited']
    ];
    const heat='<div class="scroll"><table class="vis-usage"><thead><tr><th>Pitcher</th><th>Tuesday</th><th>Saturday</th></tr></thead><tbody>'+
      usage.map(r=>'<tr><td>'+text(r[0])+'</td>'+r.slice(1).map(v=>'<td><span class="vis-usage-cell vis-usage-'+(v?v.toLowerCase():'unknown')+'">'+text(v||'Not Established')+'</span></td>').join('')+'</tr>').join('')+
      '</tbody></table></div><p class="muted">Qualitative patterns documented in the Melbourne Player Tendencies report after the Fitzroy game (December 1). These are not appearance counts, a confirmed rotation or current availability. Unestablished cells are not zero appearances. Update this coaching assessment when usage patterns change.</p>';
    const heatWrap=document.createElement('div');heatWrap.className='vis-full';
    heatWrap.innerHTML=card('Melbourne Pitching Usage Heatmap','Observed Tuesday/Saturday Usage Tendencies',heat,true);
    root.insertBefore(heatWrap, wrap.nextSibling);
  }

  function renderMelbourneVisuals(d) {
    const root = document.getElementById('melbourneVisualsContent');
    if (!root) return;
    const m = d.melbourne || {};
    const batters = Array.isArray(m.batting) ? m.batting : [];
    const pitchers = Array.isArray(m.pitching) ? m.pitching : [];
    const mb = batters.find(function (r) { return r['Team Total']; });
    const mp = pitchers.find(function (r) { return r['Team Total']; });
    const official = d.metadata || {};
    const games = value(official.melbourneGames) || value(official.melbournePlayerGames);
    const playerGames = value(official.melbournePlayerGames) || games;
    if (!mb || !mp || !games) {
      root.innerHTML = '<p class="muted">The Melbourne cumulative totals are not yet available for charts.</p>';
      return;
    }

    const teamBat = batters.concat((d.opponents || {}).batting || []).filter(function (r) { return r['Team Total']; });
    const teamPit = pitchers.concat((d.opponents || {}).pitching || []).filter(function (r) { return r['Team Total']; });
    const ab = total(teamBat, 'AB');
    const h = total(teamBat, 'H');
    const bb = total(teamBat, 'BB');
    const doubles = total(teamBat, '2B');
    const triples = total(teamBat, '3B');
    const hr = total(teamBat, 'HR');
    const pooledAvg = ab && h !== null ? h / ab : null;
    const pooledSlg = ab && [h, doubles, triples, hr].every(function (v) { return v !== null; })
      ? (h + doubles + 2 * triples + 3 * hr) / ab : null;
    const pooledObp = ab !== null && bb !== null && h !== null && ab + bb > 0
      ? (h + bb) / (ab + bb) : null;
    const pooledOps = pooledObp === null || pooledSlg === null ? null : pooledObp + pooledSlg;

    const validOuts = teamPit.map(function (r) { return outs(r.IP); });
    const pooledIp = validOuts.length && validOuts.every(function (v) { return v !== null; })
      ? validOuts.reduce(function (a, b) { return a + b; }, 0) / 3 : null;
    const ph = total(teamPit, 'H');
    const pbb = total(teamPit, 'BB');
    const per = total(teamPit, 'ER');
    const pooledEra = pooledIp && per !== null ? 9 * per / pooledIp : null;
    const pooledWhip = pooledIp && ph !== null && pbb !== null ? (ph + pbb) / pooledIp : null;

    const record = String(official.melbourneRecord || '').split(/[–—-]/).map(Number);
    const wins = record.length === 3 && record.every(Number.isFinite) ? record[0] : null;
    const losses = wins !== null ? record[1] : null;
    const draws = wins !== null ? record[2] : null;
    const rf = value(official.melbourneRF);
    const ra = value(official.melbourneRA);
    let season = '';
    if (wins !== null && wins + losses + draws > 0) {
      const n = wins + losses + draws;
      season += '<div class="vis-record" role="img" aria-label="' +
        text(wins + ' wins, ' + losses + ' losses and ' + draws + ' draws') + '">' +
        '<span class="vis-wins" style="width:' + (100 * wins / n).toFixed(1) + '%"></span>' +
        '<span class="vis-losses" style="width:' + (100 * losses / n).toFixed(1) + '%"></span>' +
        '<span class="vis-draws" style="width:' + (100 * draws / n).toFixed(1) + '%"></span></div>' +
        '<p class="vis-legend"><span><i class="vis-key vis-wins"></i>' + wins + ' Wins</span>' +
        '<span><i class="vis-key vis-losses"></i>' + losses + ' Losses</span>' +
        '<span><i class="vis-key vis-draws"></i>' + draws + ' Draws</span></p>';
    }
    if (rf !== null && ra !== null) {
      const made = rf / games, allowed = ra / games, scale = Math.max(made, allowed) * 1.07;
      season += '<h4>Runs per Official Game</h4>' +
        bar('Scored', made, scale, made.toFixed(2), false) +
        bar('Allowed', allowed, scale, allowed.toFixed(2), true) +
        '<p class="muted">Run Differential: ' + (rf - ra > 0 ? '+' : '') + text(rf - ra) +
        ' across ' + text(games) + ' games. Official ladder data, not summed partial boxes.</p>';
    }

    const battingCompare = paired('OPS', value(mb.OPS), pooledOps, 3, true) +
      paired('AVG', value(mb.AVG), pooledAvg, 3, true);
    const pitchingCompare = paired('ERA', value(mp.ERA), pooledEra, 2, false) +
      paired('WHIP', value(mp.WHIP), pooledWhip, 2, false);
    const minPa = Math.ceil(2 * playerGames);
    const minOuts = Math.ceil(playerGames);
    const hitterRows = peopleRows(batters, 'OPS', 6, {
      qualifies: function (r) { return value(r.PA) >= minPa; },
      sample: function (r) { return String(r.PA) + ' PA'; },
      decimals: 3,
      baseballRate: true,
      leagueValue: pooledOps
    }, false);
    const pitcherRows = peopleRows(pitchers, 'ERA', 6, {
      qualifies: function (r) { return outs(r.IP) !== null && outs(r.IP) >= minOuts; },
      sample: function (r) { return String(r.IP) + ' IP'; },
      decimals: 2,
      baseballRate: false,
      leagueValue: pooledEra
    }, true);

    root.innerHTML =
      card('Season Record & Run Balance', 'Official standings through ' + games + ' games.', season, true) +
      card('Melbourne Batting vs. League',
        'Team AVG & OPS compared to league totals', battingCompare, false) +
      card('Melbourne Pitching vs. League',
        'Team ERA & WHIP compared to league totals', pitchingCompare, false) +
      card('Qualified Melbourne Hitters - OPS',
        'Top six by OPS; at least ' + minPa + ' PA (2 PA per supplied Melbourne game). Includes qualified players only.', hitterRows, false) +
      card('Qualified Melbourne Pitchers - ERA',
        'Sorted by ERA; at least ' + minOuts + ' recorded outs (' + Math.floor(minOuts / 3) +
        '.' + (minOuts % 3) + ' IP).', pitcherRows, false) +
      card('Melbourne Hit Leaders',
        'Top eight players by hits; bars show singles, doubles, triples and home runs.',
        renderHitLeaders(batters), true, true);

    renderScoutingVisuals(d, root, minPa, minOuts, playerGames, games);

    const note = document.getElementById('melbourneVisualsSources');
    if (note) {
      note.textContent = 'Charts recalculate from the current uploaded data. League comparisons use ' +
        teamBat.length + ' uploaded team totals, including Melbourne, not all 16 VSBL teams. ' +
        'Historical OBP/OPS calculation limitations, incomplete opponent game coverage, provisional early-game pitching, ' +
        'and small samples affect interpretation. Melbourne player batting/pitching and leaderboards include ' +
        playerGames + ' supplied game-stat batches out of ' + games + ' completed official games; ' +
        Math.max(0,games-playerGames) + ' completed game box score(s) still pending. Official runs and record include the latest result. No unsupported game-by-game trends are shown.';
    }
  }

  window.renderMelbourneVisuals = renderMelbourneVisuals;
}());
