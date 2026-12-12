(function(){
  'use strict';
  var API = window.EmojiMakerAPI;
  if(!API) return;
  var $ = API.$, drawEye = API.drawEye, drawMouth = API.drawMouth;
  var dropPath = API.dropPath, rr = API.rr, shade = API.shade;
  var hexToRgb = API.hexToRgb, wrapText = API.wrapText, showResult = API.showResult;

  /* ---------------- emoji face maker ---------------- */
  var maker = {
    shape:'round', skin:'#FFE0C2', eyes:'dot', mouth:'smile', brows:'normal',
    extras:['blush'], bg:'transparent'
  };
  var MAKER_SHAPES = [
    ['round','圆脸',{rx:172,ry:165,top:.96,cheek:.98,jaw:.92,chin:.42,eyeX:60,eyeY:252,mouthY:336}],
    ['oval','鹅蛋脸',{rx:158,ry:182,top:.9,cheek:.95,jaw:.82,chin:.28,eyeX:58,eyeY:256,mouthY:346}],
    ['square','方脸',{rx:168,ry:164,top:.92,cheek:1,jaw:1,chin:.64,eyeX:62,eyeY:250,mouthY:334}],
    ['heart','心形脸',{rx:172,ry:170,top:1,cheek:1,jaw:.76,chin:.2,eyeX:60,eyeY:250,mouthY:330}],
    ['long','长脸',{rx:148,ry:188,top:.9,cheek:.95,jaw:.8,chin:.3,eyeX:54,eyeY:258,mouthY:352}],
    ['seed','瓜子脸',{rx:160,ry:182,top:.95,cheek:.98,jaw:.72,chin:.18,eyeX:58,eyeY:252,mouthY:344}],
    ['small','小圆脸',{rx:150,ry:146,top:.96,cheek:.98,jaw:.9,chin:.42,eyeX:54,eyeY:244,mouthY:320}],
    ['wide','宽脸',{rx:186,ry:154,top:.98,cheek:1,jaw:1,chin:.58,eyeX:68,eyeY:244,mouthY:320}],
    ['chubby','婴儿肥',{rx:180,ry:160,top:.96,cheek:1,jaw:.96,chin:.5,eyeX:64,eyeY:254,mouthY:332}],
    ['pear','梨形脸',{rx:164,ry:172,top:.76,cheek:.88,jaw:1,chin:.5,eyeX:58,eyeY:246,mouthY:340}]
  ];
  function makerGeo(shape){
    var row = MAKER_SHAPES[0];
    MAKER_SHAPES.forEach(function(s){ if(s[0] === shape) row = s; });
    var g = Object.assign({ cx:256, cy:260 }, row[2]);
    g.shape = row[0];
    g.label = row[1];
    return g;
  }
  var MAKER_SKINS = ['#FFE7D2','#FFE0C2','#F7D2B6','#E9B98F','#D79B72','#B97750','#8C5A3C','#5E3B2A'];
  var MAKER_EYES = [['dot','大眼'],['happy','开心'],['wink','眨眼'],['sleepy','困'],['star','星星'],['heart','爱心'],['angry','生气'],['x','晕']];
  var MAKER_MOUTHS = [['smile','微笑'],['grin','大笑'],['open','惊讶'],['sad','难过'],['flat','无语'],['smirk','坏笑'],['tongue','吐舌'],['kiss','亲亲']];
  var MAKER_BROWS = [['normal','自然'],['angry','生气'],['sad','难过'],['raised','惊讶'],['none','不要']];
  var MAKER_EXTRAS = [['blush','腮红'],['tear','眼泪'],['sweat','汗滴'],['glasses','眼镜'],['sunglasses','墨镜'],['cat','猫耳'],['horns','恶魔角'],['halo','光环'],['mustache','胡子']];
  var MAKER_BGS = [['transparent','透明'],['#FFF4E2','奶油'],['#FFE3EC','粉'],['#DDF0FF','蓝'],['#D9F7E3','绿'],['#FFF4A8','黄'],['#EDE4FF','紫'],['#2F2A33','深色']];

  function swatch(container, value, label, active, checker, onClick){
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'swatch' + (active ? ' active' : '') + (checker ? ' checker' : '');
    b.title = label;
    if(!checker) b.style.background = value;
    b.onclick = onClick;
    container.appendChild(b);
  }
  function chip(container, label, active, onClick){
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'opt-chip' + (active ? ' active' : '');
    b.textContent = label;
    b.onclick = onClick;
    container.appendChild(b);
  }

  function buildMakerControls(){
    var sel = $('makerShape');
    if(sel){
      if(!sel.options.length){
        MAKER_SHAPES.forEach(function(v){
          var o = document.createElement('option');
          o.value = v[0];
          o.textContent = v[1];
          sel.appendChild(o);
        });
      }
      sel.value = maker.shape;
    }

    var el = $('makerSkins'); el.innerHTML = '';
    MAKER_SKINS.forEach(function(c){
      swatch(el, c, c, maker.skin === c, false, function(){ maker.skin = c; buildMakerControls(); drawMaker(); });
    });

    el = $('makerEyes'); el.innerHTML = '';
    MAKER_EYES.forEach(function(v){
      chip(el, v[1], maker.eyes === v[0], function(){ maker.eyes = v[0]; buildMakerControls(); drawMaker(); });
    });

    el = $('makerMouths'); el.innerHTML = '';
    MAKER_MOUTHS.forEach(function(v){
      chip(el, v[1], maker.mouth === v[0], function(){ maker.mouth = v[0]; buildMakerControls(); drawMaker(); });
    });

    el = $('makerBrows'); el.innerHTML = '';
    MAKER_BROWS.forEach(function(v){
      chip(el, v[1], maker.brows === v[0], function(){ maker.brows = v[0]; buildMakerControls(); drawMaker(); });
    });

    el = $('makerExtras'); el.innerHTML = '';
    MAKER_EXTRAS.forEach(function(v){
      chip(el, v[1], maker.extras.indexOf(v[0]) !== -1, function(){
        var i = maker.extras.indexOf(v[0]);
        if(i === -1) maker.extras.push(v[0]); else maker.extras.splice(i,1);
        buildMakerControls(); drawMaker();
      });
    });

    el = $('makerBgs'); el.innerHTML = '';
    MAKER_BGS.forEach(function(v){
      swatch(el, v[0], v[1], maker.bg === v[0], v[0] === 'transparent', function(){
        maker.bg = v[0]; buildMakerControls(); drawMaker();
      });
    });
  }

  function drawMakerBrows(ctx, type, g){
    if(type === 'none') return;
    ctx.save();
    ctx.strokeStyle = '#4a342b';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    var L = g.cx - g.eyeX, R = g.cx + g.eyeX, y = g.eyeY - 48;
    function c(x1,y1,cx,cy,x2,y2){
      ctx.beginPath(); ctx.moveTo(x1,y1); ctx.quadraticCurveTo(cx,cy,x2,y2); ctx.stroke();
    }
    if(type === 'angry'){
      c(L-30,y-8,L,y,L+30,y+16); c(R-30,y+16,R,y,R+30,y-8);
    } else if(type === 'sad'){
      c(L-30,y+16,L,y,L+30,y-8); c(R-30,y-8,R,y,R+30,y+16);
    } else if(type === 'raised'){
      c(L-30,y+10,L,y-20,L+30,y-6); c(R-30,y-6,R,y-20,R+30,y+10);
    } else {
      c(L-30,y+4,L,y-8,L+30,y+2); c(R-30,y+2,R,y-8,R+30,y+4);
    }
    ctx.restore();
  }

  function drawMakerExtras(ctx, st, g){
    var has = function(k){ return st.extras.indexOf(k) !== -1; };
    var skin = st.skin, ink = '#4a352b';
    var eyeL = g.cx - g.eyeX, eyeR = g.cx + g.eyeX, eyeY = g.eyeY;
    var topY = g.cy - g.ry;

    if(has('cat')){
      ctx.save();
      ctx.fillStyle = skin; ctx.strokeStyle = ink; ctx.lineWidth = 5;
      [[g.cx-g.rx*.64, topY+28, g.cx-g.rx*.74, topY-34, g.cx-g.rx*.32, topY+38],
       [g.cx+g.rx*.64, topY+28, g.cx+g.rx*.74, topY-34, g.cx+g.rx*.32, topY+38]].forEach(function(t){
        ctx.beginPath(); ctx.moveTo(t[0],t[1]); ctx.lineTo(t[2],t[3]); ctx.lineTo(t[4],t[1]); ctx.closePath();
        ctx.fill(); ctx.stroke();
      });
      ctx.fillStyle = 'rgba(255,150,170,.65)';
      [[g.cx-g.rx*.6, topY+26, g.cx-g.rx*.67, topY-10, g.cx-g.rx*.4, topY+32],
       [g.cx+g.rx*.6, topY+26, g.cx+g.rx*.67, topY-10, g.cx+g.rx*.4, topY+32]].forEach(function(t){
        ctx.beginPath(); ctx.moveTo(t[0],t[1]); ctx.lineTo(t[2],t[3]); ctx.lineTo(t[4],t[1]); ctx.closePath(); ctx.fill();
      });
      ctx.restore();
    }
    if(has('horns')){
      ctx.save();
      ctx.fillStyle = '#E85A5A'; ctx.strokeStyle = '#8E2A2A'; ctx.lineWidth = 4;
      [[g.cx-g.rx*.5,-1],[g.cx+g.rx*.5,1]].forEach(function(p){
        var dir = p[1];
        ctx.beginPath();
        ctx.moveTo(p[0]-16,topY+32);
        ctx.quadraticCurveTo(p[0]-4*dir,topY-18,p[0]+18*dir,topY-54);
        ctx.quadraticCurveTo(p[0]+10*dir,topY+4,p[0]+16,topY+32);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      });
      ctx.restore();
    }
    if(has('halo')){
      ctx.save();
      ctx.strokeStyle = '#FFD166'; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.ellipse(g.cx, Math.max(26, topY-42), 58, 13, 0,0,Math.PI*2); ctx.stroke();
      ctx.restore();
    }
    if(has('tear')){
      ctx.save(); ctx.translate(eyeL-28, eyeY+56);
      ctx.fillStyle = '#6ec3f4'; ctx.strokeStyle = 'rgba(46,80,110,.45)'; ctx.lineWidth = 2.5;
      dropPath(ctx,0,0); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    if(has('sweat')){
      ctx.save(); ctx.translate(g.cx+g.rx-10, g.cy-g.ry*.35); ctx.rotate(.2);
      ctx.fillStyle = '#59b7f0'; ctx.strokeStyle = 'rgba(46,80,110,.45)'; ctx.lineWidth = 2.5;
      dropPath(ctx,0,0); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    if(has('glasses')){
      ctx.save();
      ctx.strokeStyle = '#3a2a20'; ctx.lineWidth = 6;
      [eyeL,eyeR].forEach(function(x){ ctx.beginPath(); ctx.arc(x,eyeY,42,0,Math.PI*2); ctx.stroke(); });
      ctx.beginPath(); ctx.moveTo(eyeL+42,eyeY); ctx.lineTo(eyeR-42,eyeY); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(eyeL-42,eyeY-4); ctx.lineTo(g.cx-g.rx+4,eyeY-10); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(eyeR+42,eyeY-4); ctx.lineTo(g.cx+g.rx-4,eyeY-10); ctx.stroke();
      ctx.restore();
    }
    if(has('sunglasses')){
      ctx.save();
      ctx.fillStyle = 'rgba(44,38,34,.92)'; ctx.strokeStyle = '#3a2a20'; ctx.lineWidth = 5;
      [eyeL,eyeR].forEach(function(x){
        ctx.beginPath(); ctx.ellipse(x,eyeY,45,31,0,0,Math.PI*2); ctx.fill(); ctx.stroke();
      });
      ctx.beginPath(); ctx.moveTo(eyeL+44,eyeY-2); ctx.lineTo(eyeR-44,eyeY-2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(eyeL-45,eyeY-6); ctx.lineTo(g.cx-g.rx+4,eyeY-12); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(eyeR+45,eyeY-6); ctx.lineTo(g.cx+g.rx-4,eyeY-12); ctx.stroke();
      ctx.restore();
    }
    if(has('mustache')){
      ctx.save();
      ctx.strokeStyle = '#4a342b'; ctx.lineWidth = 7; ctx.lineCap = 'round';
      var my = g.mouthY - 32;
      ctx.beginPath(); ctx.moveTo(g.cx,my); ctx.quadraticCurveTo(g.cx-20,my+14,g.cx-46,my+4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(g.cx,my); ctx.quadraticCurveTo(g.cx+20,my+14,g.cx+46,my+4); ctx.stroke();
      ctx.restore();
    }
  }

  function drawMakerCanvas(ctx, size, st){
    var s = size / 512;
    ctx.save(); ctx.scale(s,s); ctx.clearRect(0,0,512,512);

    if(st.bg !== 'transparent'){
      ctx.fillStyle = st.bg;
      rr(ctx,14,14,484,484,82); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 7; ctx.stroke();
    }

    var ink = '#4a352b', skin = st.skin;
    var g = makerGeo(st.shape);

    // ears
    ctx.fillStyle = skin;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 5;
    [[g.cx-g.rx-2, g.cy+g.ry*.28],[g.cx+g.rx+2, g.cy+g.ry*.28]].forEach(function(e){
      ctx.beginPath(); ctx.ellipse(e[0],e[1],30,34,0,0,Math.PI*2); ctx.fill(); ctx.stroke();
    });

    // shaped face
    var grd = ctx.createRadialGradient(g.cx-g.rx*.3, g.cy-g.ry*.45, 30, g.cx, g.cy+g.ry*.25, g.rx+g.ry*.5);
    grd.addColorStop(0, shade(skin,.16));
    grd.addColorStop(1, shade(skin,-.03));
    ctx.beginPath();
    ctx.moveTo(g.cx, g.cy-g.ry);
    ctx.bezierCurveTo(g.cx+g.rx*.55*g.top, g.cy-g.ry, g.cx+g.rx*g.top, g.cy-g.ry*.55, g.cx+g.rx, g.cy-g.ry*.1);
    ctx.bezierCurveTo(g.cx+g.rx, g.cy+g.ry*.25, g.cx+g.rx*g.cheek, g.cy+g.ry*.5, g.cx+g.rx*g.jaw, g.cy+g.ry*.78);
    ctx.bezierCurveTo(g.cx+g.rx*g.chin*1.2, g.cy+g.ry*.94, g.cx+g.rx*g.chin*.55, g.cy+g.ry, g.cx, g.cy+g.ry);
    ctx.bezierCurveTo(g.cx-g.rx*g.chin*.55, g.cy+g.ry, g.cx-g.rx*g.chin*1.2, g.cy+g.ry*.94, g.cx-g.rx*g.jaw, g.cy+g.ry*.78);
    ctx.bezierCurveTo(g.cx-g.rx*g.cheek, g.cy+g.ry*.5, g.cx-g.rx, g.cy+g.ry*.25, g.cx-g.rx, g.cy-g.ry*.1);
    ctx.bezierCurveTo(g.cx-g.rx*g.top, g.cy-g.ry*.55, g.cx-g.rx*.55*g.top, g.cy-g.ry, g.cx, g.cy-g.ry);
    ctx.closePath();
    ctx.fillStyle = grd;
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 6;
    ctx.stroke();

    if(st.extras.indexOf('blush') !== -1){
      ctx.save();
      ctx.globalAlpha = .38; ctx.fillStyle = '#ff8fa3';
      ctx.beginPath(); ctx.ellipse(g.cx-g.eyeX-18, g.mouthY-34, 35, 21, 0,0,Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(g.cx+g.eyeX+18, g.mouthY-34, 35, 21, 0,0,Math.PI*2); ctx.fill();
      ctx.restore();
    }

    drawMakerBrows(ctx, st.brows, g);

    var ecfg = { hair:'#3a241d', hairStyle:'bob' };
    drawEye(ctx,g.cx-g.eyeX,g.eyeY,st.eyes,'left',ecfg);
    drawEye(ctx,g.cx+g.eyeX,g.eyeY,st.eyes,'right',ecfg);

    ctx.strokeStyle = shade(skin,-.22);
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(g.cx-6, g.mouthY-32);
    ctx.quadraticCurveTo(g.cx, g.mouthY-26, g.cx+6, g.mouthY-32);
    ctx.stroke();

    ctx.save();
    ctx.translate(g.cx, g.mouthY); ctx.scale(1.22,1.22); ctx.translate(-g.cx, -g.mouthY);
    drawMouth(ctx, g.cx, g.mouthY, st.mouth, {});
    ctx.restore();

    drawMakerExtras(ctx, st, g);
    ctx.restore();
  }

  var makerReady = false;
  function drawMaker(){
    var c = $('makerCanvas');
    if(c) drawMakerCanvas(c.getContext('2d'), 512, maker);
  }
  function initMaker(){
    if(makerReady) return;
    makerReady = true;
    buildMakerControls();
    drawMaker();
    $('makerShape').addEventListener('change', function(){
      maker.shape = this.value;
      drawMaker();
    });
    $('makerRandom').onclick = function(){
      maker.shape = MAKER_SHAPES[Math.floor(Math.random()*MAKER_SHAPES.length)][0];
      maker.skin = MAKER_SKINS[Math.floor(Math.random()*MAKER_SKINS.length)];
      maker.eyes = MAKER_EYES[Math.floor(Math.random()*MAKER_EYES.length)][0];
      maker.mouth = MAKER_MOUTHS[Math.floor(Math.random()*MAKER_MOUTHS.length)][0];
      maker.brows = MAKER_BROWS[Math.floor(Math.random()*4)][0];
      maker.extras = ['blush'];
      if(Math.random() > .5) maker.extras.push('glasses');
      if(Math.random() > .6) maker.extras.push('cat');
      buildMakerControls(); drawMaker();
    };
    $('makerReset').onclick = function(){
      maker = { shape:'round', skin:'#FFE0C2', eyes:'dot', mouth:'smile', brows:'normal', extras:['blush'], bg:'transparent' };
      buildMakerControls(); drawMaker();
    };
    $('makerSave').onclick = function(){
      var c = document.createElement('canvas');
      c.width = c.height = 1024;
      drawMakerCanvas(c.getContext('2d'), 1024, maker);
      showResult(c.toDataURL('image/png'), 'Emoji 捏脸', 'emoji-maker-' + Date.now() + '.png');
    };
  }

  /* ---------------- text sticker maker ---------------- */
  var tstate = {
    image:null, original:null, undo:null,
    top:'今天也要开心', bottom:'',
    size:54, font:'sans', color:'#ffffff', bg:'#FF8A5C',
    emojis:[], selected:-1, tolerance:32
  };
  var TEXT_COLORS = ['#ffffff','#3a2a20','#FF5C8A','#2E9BE6','#FFC400','#12B886','#7C5CFF'];
  var TEXT_BGS = [['transparent','透明'],['#FFF4E2','奶油'],['#FFE3EC','粉'],['#DDF0FF','蓝'],['#D9F7E3','绿'],['#FFF4A8','黄'],['#EDE4FF','紫'],['#FF8A5C','橘'],['#2F2A33','深色']];
  var EMOJI_PALETTE = ['😀','😂','🥰','😎','😭','😡','🤔','😴','👍','❤️','🔥','✨','🎉','🌹','🍀','🐱','🐶','🍰','☕','⭐','💯','🙏','👀','💬'];
  var FONT_STACKS = {
    sans:'-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif',
    round:'"PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif',
    serif:'"Songti SC","SimSun","Noto Serif SC",serif',
    hand:'"Kaiti SC","KaiTi","STKaiti",serif'
  };

  function copyCanvas(c){
    var n = document.createElement('canvas');
    n.width = c.width; n.height = c.height;
    n.getContext('2d').drawImage(c,0,0);
    return n;
  }

  function coverCanvas(img, size){
    var c = document.createElement('canvas');
    c.width = c.height = size;
    var ctx = c.getContext('2d');
    var s = Math.max(size/img.width, size/img.height);
    var w = img.width*s, h = img.height*s;
    ctx.drawImage(img, (size-w)/2, (size-h)/2, w, h);
    return c;
  }

  function buildTextControls(){
    var el = $('textColors'); el.innerHTML = '';
    TEXT_COLORS.forEach(function(c){
      swatch(el, c, c, tstate.color === c, false, function(){
        tstate.color = c; buildTextControls(); drawText();
      });
    });
    el = $('textBgs'); el.innerHTML = '';
    TEXT_BGS.forEach(function(v){
      swatch(el, v[0], v[1], tstate.bg === v[0], v[0] === 'transparent', function(){
        tstate.bg = v[0]; buildTextControls(); drawText();
      });
    });
  }

  function isLightColor(hex){
    var c = hexToRgb(hex);
    return (c.r*.299 + c.g*.587 + c.b*.114) > 170;
  }

  function wrapAt(ctx, text, maxW, size, font){
    ctx.font = '900 ' + size + 'px ' + font;
    var chars = Array.from(text);
    var lines = [], line = '';
    chars.forEach(function(ch){
      var test = line + ch;
      if(line && ctx.measureText(test).width > maxW){ lines.push(line); line = ch; }
      else line = test;
    });
    if(line) lines.push(line);
    return lines;
  }

  function fitText(ctx, text, maxW, maxLines, startSize, minSize, font){
    for(var size = startSize; size >= minSize; size -= 2){
      var lines = wrapAt(ctx, text, maxW, size, font);
      if(lines.length <= maxLines) return { lines:lines, size:size };
    }
    return { lines: wrapAt(ctx, text, maxW, minSize, font).slice(0, maxLines), size: minSize };
  }

  function drawTextBlock(ctx, text, size, centerY, st){
    if(!text) return;
    var font = FONT_STACKS[st.font] || FONT_STACKS.sans;
    var fit = fitText(ctx, text, 460, 2, size, 20, font);
    var fs = fit.size;
    var lh = fs * 1.14;
    var lines = fit.lines;
    var cy = centerY - (lines.length - 1) * lh / 2;
    var outline = isLightColor(st.color) ? '#3a2a20' : '#ffffff';
    lines.forEach(function(ln, i){
      var y = cy + i * lh;
      ctx.font = '900 ' + fs + 'px ' + font;
      ctx.lineWidth = Math.max(6, fs * .15);
      ctx.strokeStyle = outline;
      ctx.lineJoin = 'round';
      ctx.strokeText(ln, 256, y);
      ctx.fillStyle = st.color;
      ctx.fillText(ln, 256, y);
    });
  }

  function drawTextCanvas(ctx, size, st, showSelection){
    var s = size / 512;
    ctx.save();
    ctx.scale(s,s);
    ctx.clearRect(0,0,512,512);

    if(st.image){
      ctx.drawImage(st.image,0,0,512,512);
    } else if(st.bg !== 'transparent'){
      ctx.fillStyle = st.bg;
      rr(ctx,14,14,484,484,64);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.6)';
      ctx.lineWidth = 8;
      ctx.stroke();
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    drawTextBlock(ctx, st.top, st.size, 78, st);
    drawTextBlock(ctx, st.bottom, st.size, 436, st);

    var emojiFont = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
    st.emojis.forEach(function(e, i){
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.rotate(e.angle || 0);
      ctx.font = e.size + 'px ' + emojiFont;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(e.char, 0, 0);
      if(showSelection && i === st.selected){
        ctx.beginPath();
        ctx.setLineDash([6,6]);
        ctx.arc(0,0,e.size*.62,0,Math.PI*2);
        ctx.strokeStyle = 'rgba(255,255,255,.95)';
        ctx.lineWidth = 3;
        ctx.stroke();
      }
      ctx.restore();
    });
    ctx.restore();
  }

  function drawText(){
    var c = $('textCanvas');
    if(c) drawTextCanvas(c.getContext('2d'), 512, tstate, true);
  }

  function removeBackgroundAt(canvas, x, y, tol){
    var ctx = canvas.getContext('2d', { willReadFrequently:true });
    var img = ctx.getImageData(0,0,512,512);
    var d = img.data;
    x = Math.max(0, Math.min(511, Math.round(x)));
    y = Math.max(0, Math.min(511, Math.round(y)));
    var start = (y*512+x)*4;
    if(d[start+3] < 20) return false;
    var sr = d[start], sg = d[start+1], sb = d[start+2];
    var lim = tol*tol*3;
    var seen = new Uint8Array(512*512);
    var stack = [y*512+x];
    while(stack.length){
      var p = stack.pop();
      if(seen[p]) continue;
      seen[p] = 1;
      var i = p*4;
      var dr = d[i]-sr, dg = d[i+1]-sg, db = d[i+2]-sb;
      if(dr*dr+dg*dg+db*db > lim) continue;
      d[i+3] = 0;
      var px = p % 512, py = (p / 512) | 0;
      if(px > 0) stack.push(p-1);
      if(px < 511) stack.push(p+1);
      if(py > 0) stack.push(p-512);
      if(py < 511) stack.push(p+512);
    }
    ctx.putImageData(img,0,0);
    return true;
  }

  var textReady = false, textDrag = -1;
  function initText(){
    if(textReady) return;
    textReady = true;

    $('topText').value = tstate.top;
    $('bottomText').value = tstate.bottom;
    $('textSize').value = tstate.size;
    $('textFont').value = tstate.font;
    $('textTolerance').value = tstate.tolerance;
    $('emojiSize').value = 54;
    buildTextControls();
    drawText();

    var palette = $('emojiPalette');
    EMOJI_PALETTE.forEach(function(ch){
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'emoji-btn';
      b.textContent = ch;
      b.onclick = function(){
        var n = tstate.emojis.length;
        var slots = [[92,92],[420,92],[92,256],[420,256],[92,420],[420,420],[256,92],[256,420]];
        var slot = slots[n % slots.length];
        var size = parseInt($('emojiSize').value,10) || 54;
        tstate.emojis.push({ char:ch, x:slot[0], y:slot[1], size:size, angle:0 });
        tstate.selected = tstate.emojis.length - 1;
        drawText();
      };
      palette.appendChild(b);
    });

    function bindText(id, key){
      $(id).addEventListener('input', function(){ tstate[key] = this.value; drawText(); });
    }
    bindText('topText','top');
    bindText('bottomText','bottom');

    $('textSize').addEventListener('input', function(){ tstate.size = parseInt(this.value,10); drawText(); });
    $('textFont').addEventListener('change', function(){ tstate.font = this.value; drawText(); });
    $('textTolerance').addEventListener('input', function(){ tstate.tolerance = parseInt(this.value,10); });
    $('emojiSize').addEventListener('input', function(){
      if(tstate.selected < 0) return;
      tstate.emojis[tstate.selected].size = parseInt(this.value,10);
      drawText();
    });
    $('emojiRotate').onclick = function(){
      if(tstate.selected < 0) return;
      tstate.emojis[tstate.selected].angle = (tstate.emojis[tstate.selected].angle || 0) + Math.PI/12;
      drawText();
    };
    $('textClear').onclick = function(){ tstate.emojis = []; tstate.selected = -1; drawText(); };

    $('textPhotoBtn').onclick = function(){ $('textPhotoInput').click(); };
    $('textPhotoInput').addEventListener('change', function(){
      var file = this.files && this.files[0];
      if(!file) return;
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function(){
        var c = coverCanvas(img,512);
        tstate.image = c;
        tstate.original = copyCanvas(c);
        tstate.undo = null;
        URL.revokeObjectURL(url);
        drawText();
      };
      img.src = url;
    });
    $('textPhotoClear').onclick = function(){
      tstate.image = null; tstate.original = null; tstate.undo = null;
      drawText();
    };
    $('textUndo').onclick = function(){
      if(!tstate.undo) return;
      tstate.image = copyCanvas(tstate.undo);
      tstate.undo = null;
      drawText();
    };

    $('textSave').onclick = function(){
      var out = tstate.image ? 512 : 1024;
      var c = document.createElement('canvas');
      c.width = c.height = out;
      drawTextCanvas(c.getContext('2d'), out, tstate, false);
      showResult(c.toDataURL('image/png'), '文字表情包', 'text-sticker-' + Date.now() + '.png');
    };
    $('textSaveWebp').onclick = function(){
      var out = tstate.image ? 512 : 1024;
      var c = document.createElement('canvas');
      c.width = c.height = out;
      drawTextCanvas(c.getContext('2d'), out, tstate, false);
      showResult(c.toDataURL('image/webp', .92), '文字表情包', 'text-sticker-' + Date.now() + '.webp');
    };

    var canvas = $('textCanvas');
    function localPoint(e){
      var r = canvas.getBoundingClientRect();
      return { x:(e.clientX-r.left)/r.width*512, y:(e.clientY-r.top)/r.height*512 };
    }
    canvas.addEventListener('pointerdown', function(e){
      var p = localPoint(e);
      for(var i = tstate.emojis.length - 1; i >= 0; i--){
        var em = tstate.emojis[i];
        if(Math.hypot(p.x-em.x, p.y-em.y) < em.size*.62){
          tstate.selected = i;
          textDrag = i;
          $('emojiSize').value = em.size;
          canvas.setPointerCapture(e.pointerId);
          canvas.style.cursor = 'grabbing';
          drawText();
          e.preventDefault();
          return;
        }
      }
      if(tstate.image){
        tstate.undo = copyCanvas(tstate.image);
        if(removeBackgroundAt(tstate.image, p.x, p.y, tstate.tolerance)){
          drawText();
          e.preventDefault();
        }
      } else {
        tstate.selected = -1;
        drawText();
      }
    });
    canvas.addEventListener('pointermove', function(e){
      if(textDrag < 0) return;
      var p = localPoint(e);
      var em = tstate.emojis[textDrag];
      em.x = Math.max(30, Math.min(482, p.x));
      em.y = Math.max(30, Math.min(482, p.y));
      drawText();
      e.preventDefault();
    });
    function endDrag(){
      if(textDrag >= 0){
        textDrag = -1;
        canvas.style.cursor = 'grab';
      }
    }
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', endDrag);
    canvas.style.cursor = 'grab';
  }

  /* ---------------- mode tabs ---------------- */
  function setMode(mode){
    document.querySelectorAll('.mode-panel').forEach(function(p){
      p.classList.toggle('active', p.id === 'panel-' + mode);
    });
    document.querySelectorAll('.mode-tab').forEach(function(b){
      b.classList.toggle('active', b.dataset.mode === mode);
    });
    if(mode === 'face') initMaker();
    if(mode === 'text') initText();
    window.scrollTo({ top:0, behavior:'smooth' });
  }
  document.querySelectorAll('.mode-tab').forEach(function(b){
    b.onclick = function(){ setMode(this.dataset.mode); };
  });

  if(location.search.indexOf('embed=face') !== -1){
    document.body.classList.add('embed-face');
    initMaker();
  } else if(location.search.indexOf('embed=text') !== -1){
    document.body.classList.add('embed-text');
    initText();
  } else if(location.search.indexOf('embed=photo') !== -1){
    document.body.classList.add('embed-photo');
  }
})();
