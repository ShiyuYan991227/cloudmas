// Handmade vector props are shared between the workbenches and the travel journal.
const $ = (id) => document.getElementById(id),
  range = (n) => Array.from({ length: n }, (_, i) => i)
const star = (x, y, r = 8, c = '#ffdf89', a = 0) =>
  '<path fill="' +
  c +
  '" transform="translate(' +
  x +
  ' ' +
  y +
  ') rotate(' +
  a +
  ')" d="M' +
  range(10)
    .map((i) =>
      [
        Math.sin((i * Math.PI) / 5) * r * (i % 2 ? 0.48 : 1),
        -Math.cos((i * Math.PI) / 5) * r * (i % 2 ? 0.48 : 1),
      ].join(','),
    )
    .join(' ') +
  'Z"/>'
const circle = (x, y, r, c) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/>'
const text = (x, y, t, size = 16, c = '#ffe4b5') =>
  '<text x="' +
  x +
  '" y="' +
  y +
  '" font-size="' +
  size +
  '" font-family="system-ui" text-anchor="middle" fill="' +
  c +
  '">' +
  t +
  '</text>'
const group = (x, y, scale, html, angle = 0) =>
  '<g transform="translate(' + x + ' ' + y + ') rotate(' + angle + ') scale(' + scale + ')">' + html + '</g>'
const defs = `<defs>
<linearGradient id="gold8" x2="1" y2="1"><stop stop-color="#fff2ba"/><stop offset=".5" stop-color="#fac16b"/><stop offset="1" stop-color="#bb6438"/></linearGradient>
<linearGradient id="glass8"><stop stop-color="#fff" stop-opacity=".38"/><stop offset=".21" stop-color="#fff" stop-opacity=".04"/><stop offset=".75" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#a9faff" stop-opacity=".55"/></linearGradient>
<linearGradient id="red8" x2=".3" y2="1"><stop stop-color="#ff8272"/><stop offset=".5" stop-color="#d43f50"/><stop offset="1" stop-color="#932345"/></linearGradient>
<radialGradient id="dough8"><stop stop-color="#ffd08d"/><stop offset=".82" stop-color="#df8845"/><stop offset="1" stop-color="#ad532a"/></radialGradient>
</defs>`
const gold = 'url(#gold8)',
  red = 'url(#red8)',
  cream = '#fff0c9'
const bow = `<path d="M0 0L-15 28L-17 19L-26 21L-6 -2M0 0L15 28L17 19L26 21L6 -2" fill="#c32b43"/><path d="M0 0 Q-41 -37 -36 -5Q-35 15 0 0Q38 15 36 -7Q37 -36 0 0" fill="${red}" stroke="#ff9481" stroke-width="2"/>${circle(0, 0, 8, red)}`
const bottle = (c, mark = 0) =>
  `<g stroke="#fff0ba" stroke-width="2"><path d="M-9 -35h18v16C37 -4 31 32 0 32S-37 -4 -9 -19Z" fill="url(#glass8)"/><path d="M-9 -35h18v-10H-9Z" fill="${gold}"/><path d="M-13 -32H13" stroke-width="5"/></g><path d="M-21 -5Q-14 -12 0 -6T21 -7Q33 25 1 28Q-30 27 -21 -5" fill="${c}"/>${mark ? star(0, 9, 12, cream) : circle(0, 9, 9, gold)}<path d="M-18 4Q-19 12 -14 15" stroke="white" stroke-width="4" fill="none" stroke-linecap="round"/>`
const parcel = (c = '#b93a4e', r = gold, closed = true) =>
  `<rect x="-36" y="-18" width="72" height="55" rx="6" fill="${c}"/><path d="M-36 -3H36V6H-36Z" fill="#32183235"/><rect x="-41" y="-29" width="82" height="22" rx="5" fill="${c}" stroke="#ffeac67a" stroke-width="2"/>${r ? '<path d="M-6 -29H6V37H-6Z" fill="' + r + '"/>' : ''}${closed ? group(0, -28, 0.73, bow) : ''}`
const cookie = (i, icing = true) =>
  `<g fill="url(#dough8)" stroke="#9c472a" stroke-width="3" stroke-linejoin="round">${i === 0 ? star(0, 1, 46, 'url(#dough8)') : i === 1 ? '<path d="M-8 -12C-43 -52 43 -52 8 -12C35 -25 48 -2 18 2L13 6L29 25C32 40 13 44 0 22C-14 44 -32 40 -29 25L-13 6L-18 2C-48 -2 -35 -25 -8 -12Z"/>' : '<path d="M0 -44L-23 -12H-13L-33 10H-20L-39 29H-8V39H8V29H39L20 10H33L13 -12H23Z"/>'}</g>${icing ? group(0, 0, 0.85, i === 1 ? circle(-6, -25, 2.2, '#572033') + circle(6, -25, 2.2, '#572033') + '<path d="M-6 -18Q0 -12 6 -18" stroke="white" fill="none"/>' + circle(0, 0, 4, red) + circle(0, 12, 4, cream) : i === 2 ? '<path d="M-11 -12L10 -7M-19 1L21 10M-22 16L18 22" fill="none" stroke="#fff4cc" stroke-width="5" stroke-linecap="round"/>' : '<g stroke="#fff7da" stroke-width="4" stroke-linejoin="round">' + star(0, 1, 39, 'none') + '</g>') : ''}`
const envelope = (c) =>
  `<rect x="-42" y="-28" width="84" height="56" rx="5" fill="#ffefc9"/><path d="M-41 24L-3 -8L41 24M-42 -25L0 8L42 -25" stroke="#dba169" stroke-width="2.5" fill="#ffdf9d"/>${circle(0, 7, 13, c)}${star(0, 7, 8)}`
const bell = `<path d="M-35 23Q-21 12 -22 -3Q-23 -28 0 -29Q22 -29 22 -3Q21 12 35 23Z" fill="${gold}" stroke="#b66734" stroke-width="2"/>${circle(0, 27, 7, gold)}${group(0, -27, 0.66, bow)}<path d="M-13 1Q-14 -11 -7 -14" stroke="#fff4d6" stroke-width="4" stroke-linecap="round" fill="none"/>`
const snowflake = range(6)
  .map(
    (i) =>
      '<path transform="rotate(' +
      60 * i +
      ')" d="M0 0V-39M-10 -31L0 -20L10 -31" fill="none" stroke="#d5ffff" stroke-width="5" stroke-linecap="round"/>',
  )
  .join('')
function face(type) {
  const color = { rabbit: '#ffeadd', deer: '#cd783e', snow: '#effaff', bear: '#ca885a', santa: '#ffcb9d' }[
      type
    ],
    santa = type === 'santa'
  return (
    [-1, 1]
      .map((k) =>
        type === 'rabbit'
          ? group(
              21 * k,
              -24,
              1,
              '<ellipse rx="10" ry="26" fill="#fff6e8"/><ellipse rx="5" ry="19" fill="#ffb29a"/>',
              k * 16,
            )
          : type === 'bear'
            ? circle(k * 30, -20, 11, color) + circle(k * 30, -20, 6, '#763f33')
            : type === 'deer'
              ? group(
                  k * 20,
                  -19,
                  1,
                  '<path d="M0 2V-25M0 -12L' +
                    12 * k +
                    ' -21" stroke="#743f2e" stroke-width="7" stroke-linecap="round"/>' +
                    circle(k * 13, 3, 10, color),
                )
              : '',
      )
      .join('') +
    circle(0, 5, 35, color) +
    (santa
      ? circle(0, 23, 28, cream) +
        '<path d="M-35 -7Q-10 -69 36 -32L23 -29L34 -7" fill="' +
        red +
        '"/>' +
        circle(35, -32, 8, cream) +
        '<rect x="-37" y="-16" width="74" height="12" rx="6" fill="#fff9dc"/>'
      : '') +
    [-1, 1]
      .map(
        (k) =>
          circle(k * 13, 3, 4, '#382137') +
          circle(k * 13 - 1, 2, 1.6, '#fff') +
          circle(k * 21, 13, 5, '#f28a80'),
      )
      .join('') +
    (type === 'snow'
      ? '<path d="M-3 8L21 14L-3 16Z" fill="#f8863c"/>'
      : circle(0, 11, santa ? 8 : 5, type === 'deer' || santa ? red : '#4f2931')) +
    '<path d="M-6 20Q0 26 6 20" stroke="#803d31" stroke-width="2.6" fill="none" stroke-linecap="round"/>'
  )
}
const icon = (html) => '<svg viewBox="-55 -55 110 110" aria-hidden="true">' + html + '</svg>'
const art = (html) =>
  `<svg viewBox="0 0 360 315" xmlns="http://www.w3.org/2000/svg"><g opacity=".75">${range(28)
    .map((i) => star((i * 133 + 22) % 348, 20 + ((i * 59) % 238), (i % 4) + 2, i % 3 ? '#ffdc8f' : '#fff'))
    .join(
      '',
    )}</g><path d="M-10 15Q89 58 180 19Q257 58 370 12" stroke="#a27756" fill="none" stroke-width="2"/>${range(
    16,
  )
    .map((i) =>
      circle(
        10 + i * 23,
        24 + 16 * Math.abs(Math.sin((i * Math.PI) / 7.5)),
        3.5,
        i % 3 ? '#ffdb86' : '#fff3dc',
      ),
    )
    .join(
      '',
    )}<ellipse cx="180" cy="270" rx="145" ry="27" fill="#10092144"/><ellipse cx="180" cy="266" rx="130" ry="19" fill="none" stroke="#ffeda64c"/>${html}</svg>`
const names = [
  '姜饼屋',
  '极光酒吧',
  '礼物工厂',
  '愿望邮局',
  '旋转木马',
  '星愿城堡',
  '极光摩天轮',
  '环岛列车',
  '姜饼风车村',
  '圣诞钟塔',
  '雪人接雪',
  '星光雪橇',
]
const badges = [
  cookie(1),
  bottle('#63eddf', 1),
  parcel(),
  envelope(red),
  bell,
  star(0, 0, 43, gold),
  snowflake,
  parcel('#357ea4'),
  cookie(2),
  bell,
  face('snow'),
  star(0, 0, 45, gold),
]
const lang = ['Gingerbread', 'Aurora Bar', 'Toy Workshop', 'Starlight Post', 'Cloudmas']
const mainGoals = [
  '烤一块姜饼',
  '调一杯魔法饮品',
  '包好一份礼物',
  '寄出星愿',
  '找圣诞老人交付',
  '乘坐星光雪橇',
]
const inks = ['#ff7596', '#59e3d8', '#b999ff', '#ffd66a']
export function festival({ pause, go, effect, ride, localMagic }) {
  const dlg = $('dlg'),
    book = $('book')
  let state = { done: {}, orders: 0, wishes: [], met: [], deliveries: 0 },
    stored = true,
    active = null,
    toastTimer
  try {
    const old = JSON.parse(localStorage.getItem('cloudmas.winter.8'))
    if (old?.done) Object.assign(state, old)
  } catch {
    stored = false
  }
  const done = state.done,
    has = (i) => Object.hasOwn(done, i)
  const progress = () => range(4).filter(has).length
  const canEnd=()=>has(11)||!!state.letter
  function refresh() {
    const goal = has(11) ? 5 : (range(4).find((i) => !has(i)) ?? 4)
    book.innerHTML =
      icon(envelope('#b03246')) +
      '<span>圣诞手帐　' +
      Object.keys(done).length +
      '/12<strong>' +
      (canEnd()?(state.letter?.opened?'重读新年回信':'✉ 拆开终章来信'):mainGoals[goal]) +
      '</strong></span>'
  }
  function save() {
    try {
      localStorage.setItem('cloudmas.winter.8', JSON.stringify(state))
    } catch {
      stored = false
    }
    refresh()
  }
  function notify(t) {
    clearTimeout(toastTimer)
    $('toast').textContent = t
    $('toast').hidden = false
    toastTimer = setTimeout(() => ($('toast').hidden = true), 3400)
  }
  function award(i, label, quiet = false) {
    const fresh = !has(i)
    done[i] = label
    save()
    if (!quiet) notify((fresh ? '新印章  ✦  ' : '✦  ') + names[i] + ' · ' + label)
  }
  function stop() {
    active?.()
    active = null
  }
  dlg.addEventListener('close', () => {
    if (!dlg.open) {
      stop()
      dlg.className = ''
    }
  })
  function show(title, tone = 4, style = '', over = lang[tone]) {
    pause()
    stop()
    dlg.className = 'fete ' + style
    dlg.dataset.tone = tone
    dlg.innerHTML =
      '<svg width="0" height="0" style="position:absolute">' +
      defs +
      '</svg><div class="inner"><div class="eyebrow">' +
      over +
      '</div><h2>' +
      title +
      '</h2><button class="close" aria-label="关闭">×</button><div id="story"></div></div>'
    dlg.querySelector('.close').onclick = () => dlg.close()
    if (!dlg.open) dlg.showModal()
    dlg.scrollTop = 0
    return $('story')
  }
  function btn(root, label, fn, primary = false, html = '') {
    const el = document.createElement('button')
    el.type = 'button'
    if (primary) el.className = 'primary'
    if (html) el.innerHTML = html
    el.append(document.createTextNode(label))
    el.onclick = fn
    root.append(el)
    return el
  }
  function el(root, cls = '', tag = 'div', copy = '') {
    const e = document.createElement(tag)
    e.className = cls
    e.textContent = copy
    root.append(e)
    return e
  }
  function row(r) {
    return el(r, 'row')
  }
  function leave(fn) {
    stop()
    dlg.close()
    fn?.()
  }
  function travel(n) {
    leave(() => go(n))
  }
  function ending(count){
    const gifts=[
      ['🔔','驯鹿的铜铃','愿新年每一次意外的敲门声，都带来你想听的好消息。'],
      ['🧣','雪人的长围巾','愿你走得再远，也有人记得给你留一盏灯。'],
      ['🌙','一小片月光','愿你偶尔也能心安理得地绕个远路，遇见计划以外的风景。'],
      ['⭐','口袋里的北极星','愿你在犹豫的时候，依然听得清自己心里的声音。'],
      ['🍪','最后一块星星姜饼','愿你有许多个午后，和喜欢的人一起，把时间慢慢花掉。']
    ]
    if(!state.letter){
      state.letter={gift:Math.floor(Math.random()*gifts.length),count:count??state.best??0,role:state.role||0}
      save()
    }
    const l=state.letter,[symbol,name,line]=gifts[l.gift]
    const open=()=>{
      const r=show('给'+['赤狐','雪兔','驯鹿','雪人','棕熊','银灰猫','熊猫','垂耳犬'][l.role]+'的新年回信',4,'','CLOUDMAS  ·  HAPPY NEW YEAR')
      r.style.textAlign='center'
      const card=el(r,'','div',symbol)
      card.style.fontSize='58px'
      card.animate?.([{transform:'scale(.3) rotate(-25deg)'},{transform:'scale(1)'}],{duration:700})
      el(r,'minor','div',name)
      el(r,'','p',line)
      el(r,'hint','div','梦幻旅程 · 完　✦　云上小镇全体居民')
      const a=row(r)
      btn(a,'再逛一会儿',()=>leave())
      btn(a,'结束旅程',()=>leave(()=>location.reload()),true)
    }
    if(count==null && state.letter.opened)return open()
    const r=show('最后一封信，是寄给你的',4,'','✦　旅 程 终 章　✦')
    r.style.textAlign='center'
    el(r,'','p','雪橇滑过最后一座屋顶，停在圣诞树下。小兔子追了上来，把一封还沾着雪的信塞进你手里。')
    el(r,'hint','div','四份委托全部完成　·　本次送达 '+(count??l.count)+' 岛')
    btn(row(r),'拆开新年礼物',()=>{l.opened=true;save();open()},true)
  }
  function journal() {
    const r = show('圣诞手帐', 4, '', 'Letters from Cloudmas')
    if(canEnd())btn(row(r),state.letter?.opened?'重读新年回信':'进入终章 · 拆开新年礼物',()=>ending(),true)
    el(
      r,
      '',
      'p',
      has(11)
        ? '你已经是圣诞小镇的星光邮差。雪橇随时在广场等你。'
        : '你误闯了云端的圣诞镇。今晚，动物工坊想请你亲手完成一份寄往地球的礼物。',
    )
    const next = range(4).find((i) => !has(i)),
      j = el(r, 'journal')
    el(
      j,
      '',
      'div',
      has(11)
        ? '雪橇飞行 ' + state.deliveries + ' 次　·　最佳投递 ' + (state.best || 0) + '/4 岛'
        : progress() + '/4　' + mainGoals[next ?? 4],
    )
    btn(j, next == null ? '找圣诞老人' : '去' + names[next], () => travel(next ?? 'santa'), true)

    el(r, 'minor', 'div', '工坊委托　·　点印章前往')
    const stamps = el(r, 'stamps')
    names.forEach((n, i) => {
      const b = btn(stamps, n, () => travel(i === 11 ? 'santa' : i), false, icon(badges[i]))
      if (has(i)) b.className = 'earned'
      el(b, 'caption', 'span', has(i) ? '✓ ' + done[i] : '待探索')
    })
    el(
      r,
      'hint',
      'div',
      '认识了 ' +
        state.met.length +
        ' 位居民　·　完成 ' +
        state.orders +
        ' 份工厂订单　·　' +
        (stored ? '进度保存在本机浏览器' : '本次进度仅在当前页面保留'),
    )
    const buttons = row(r)
    buttons.style.marginTop = '14px'
    if (state.wishes.length) btn(buttons, '我的星愿 ' + state.wishes.length, archive)
    btn(buttons, '看看地图', () => travel('map'))
    btn(buttons, '恢复雪夜原色', () => {
      leave(() => effect('clear'))
      notify('雪花又变回了白色')
    })
  }
  function archive() {
    const r = show('寄给地球的星愿', 3, '', 'Starlight Post')
    for (const w of state.wishes) {
      const j = el(r, 'journal')
      el(j, '', 'div', w)
    }
    btn(r, '回到手帐', journal)
  }
  book.onclick = journal
  refresh()
  function talk(n) {
    if (!state.met.includes(n.name)) {
      state.met.push(n.name)
      save()
    }
    const r = show(n.name, 4, 'talking', n.job + '  ·  Cloudmas')
    const speech = el(r, 'speech')
    speech.innerHTML = icon(face(n.type)).replace('<svg ', '<svg width="104" height="104" ')
    const santa = n.type === 'santa',
      ready = progress() === 4
    el(
      speech,
      '',
      'p',
      santa
        ? ready
          ? has(11)
            ? '雪橇又装满啦。想再和我一起飞越五座岛吗？'
            : '姜饼、魔法饮品、礼物，还有一颗会发亮的愿望。你愿意亲自把它们送往地球吗？'
          : '地球人以为我一个人做完了所有礼物。其实熊负责包装，兔子烘焙，麋鹿只管最后一程。\n今晚的委托还差 ' +
            (4 - progress()) +
            ' 件，愿意帮忙吗？'
        : n.shop === 2
          ? '这是今天的第 ' + (state.orders + 1) + ' 张订单。你来对单、折纸、系缎带，我负责把礼物搬到树下。'
          : n.line,
    )
    const actions = row(r)
    if(santa&&canEnd())btn(actions,'最后一封信',()=>ending(),true)
    if (santa && ready) el(speech.lastChild, 'hint', 'span', '　飞近每座岛时，按空格或点投递按钮送出礼盒。')
    if (santa)
      btn(
        actions,
        ready ? (has(11) ? '再乘雪橇' : '交付委托 · 坐上雪橇') : '查看委托',
        ready ? () => leave(() => ride(6)) : journal,
        true,
      )
    else btn(actions, n.action, n.fn, true)
    if (n.extra) btn(actions, n.extra[0], n.extra[1])
    btn(actions, '再见', () => dlg.close())
  }
  function bench(i, steps, index, title, hint, painting) {
    const r = show(names[i], i)
    const strip = el(r, 'steps')
    steps.forEach((s, j) => el(strip, j === index ? 'active' : j < index ? 'past' : '', 'span', s))
    const stage = el(r, 'stage'),
      pic = el(stage, 'art'),
      info = el(stage)
    const draw = (html) => {
      pic.innerHTML = art(html)
    }
    draw(painting)
    el(info, '', 'h2', title)
    const msg = el(info, '', 'p', hint),
      actions = el(info, 'choices'),
      note = el(info, 'hint')
    return { pic, info, msg, actions, note, draw }
  }
  function choice(b, label, fn, prop) {
    return btn(b.actions, label, fn, false, icon(prop))
  }
  function barMeter(b) {
    const meter = el(b.info, 'meter'),
      fill = el(meter)
    return (n) => (fill.style.width = Math.min(100, n * 100) + '%')
  }
  function timing(b, label, fn) {
    const track = el(b.info, 'timing')
    el(track, '', 'span')
    const needle = el(track)
    const start = performance.now()
    let id,
      misses = 0
    const value = () => 0.5 - 0.5 * Math.cos((performance.now() - start) * (misses >= 2 ? 0.0012 : 0.002))
    function tick() {
      needle.style.left = 100 * value() + '%'
      id = requestAnimationFrame(tick)
    }
    tick()
    active = () => cancelAnimationFrame(id)
    btn(
      b.actions,
      label,
      () => {
        const d = value()
        if (d < 0.33 || d > 0.67) {
          misses++
          if (misses === 3)
            btn(b.actions, '请店员帮忙', () => {
              stop()
              fn()
            })
          b.note.textContent = d < 0.33 ? '还差一点，等指针走进薄荷色区。' : '稍微晚了些，下一轮还有机会。'
          return
        }
        stop()
        fn()
      },
      true,
    )
  }
  function finish(i, label, description, prop, replay) {
    award(i, label, true)
    const b = bench(
      i,
      ['✦  已收录到圣诞手帐  ·  ' + progress() + '/4'],
      0,
      label,
      description,
      '<g class="float">' + group(180, 166, 2.15, prop) + '</g>',
    )
    const next = range(4).find((j) => !has(j))
    btn(b.actions, next == null ? '去找圣诞老人' : '去' + names[next], () => travel(next ?? 'santa'), true)
    btn(b.actions, '再做一次', replay)
    btn(b.actions, '回到小镇', () => dlg.close())
  }
  // Track rotation in local SVG coordinates, including touch and pen input.
  function turn(b, center, goal, paint, next, label) {
    let turns = 0,
      last = null
    const meter = barMeter(b)
    function add(amount) {
      turns = Math.min(goal, turns + amount)
      paint(turns)
      meter(turns / goal)
      b.note.textContent = '已完成 ' + Math.floor(turns * 10) / 10 + ' / ' + goal + ' 圈'
      if (turns >= goal - 0.0001) next()
    }
    const get = (e) => {
      const p = point(b.pic, e)
      return Math.atan2(p.y - center, p.x - 180)
    }
    b.pic.onpointerdown = (e) => {
      b.pic.setPointerCapture(e.pointerId)
      last = get(e)
    }
    b.pic.onpointermove = (e) => {
      if (last == null || !b.pic.hasPointerCapture(e.pointerId)) return
      const angle = get(e),
        delta = angle - last
      last = angle
      const p = point(b.pic, e)
      if (Math.hypot(p.x - 180, p.y - center) < 18) return
      add(Math.min(0.13, Math.abs(Math.atan2(Math.sin(delta), Math.cos(delta))) / (Math.PI * 2)))
    }
    b.pic.onlostpointercapture = () => (last = null)
    btn(b.actions, label + '半圈', () => add(0.5))
  }
  function point(pic, e) {
    return new DOMPoint(e.clientX, e.clientY).matrixTransform(
      pic.querySelector('svg').getScreenCTM().inverse(),
    )
  }
  function brew() {
    const steps = ['选基底', '量取', '魔法水', '搅拌', '封杯'],
      bases = ['蔓越莓', '冰薄荷', '蓝莓夜露'],
      waters = ['星星糖浆', '初雪结晶', '晚霞花蜜'],
      waterColors = ['#ffdf78', '#aff7ff', '#ff9bbb']
    let base,
      water,
      dose = 0,
      drops = [],
      mixColor
    function glass(turns = 0) {
      const h = dose * 16 + drops.length * 9,
        top = 243 - h
      return `<defs><clipPath id="cup"><path d="M114 99L128 226Q130 247 180 247T232 226L246 99Z"/></clipPath><linearGradient id="drink" x2=".2" y2="1"><stop stop-color="${mixColor || inks[base] || '#d8f7ff'}"/><stop offset="1" stop-color="${inks[base] || '#ffffff'}"/></linearGradient></defs>
 <ellipse cx="180" cy="258" rx="78" ry="11" fill="#cbfcf62b"/>
 <path d="M108 96L122 228Q124 253 180 253T238 228L252 96" fill="url(#glass8)" stroke="#ffe6c9" stroke-width="3"/>
 <g clip-path="url(#cup)">${
   dose
     ? `<rect x="108" y="${top}" width="148" height="${h + 10}" fill="url(#drink)" opacity=".9"/><ellipse cx="180" cy="${top}" rx="66" ry="10" fill="${mixColor || inks[base]}" stroke="#fffdcf"/>
 ${range(18)
   .map((i) => circle(133 + ((i * 53) % 99), top + 5 + ((i * 29) % h), 1 + (i % 3), '#ffffff8a'))
   .join('')}
 ${drops.map((c, i) => star(149 + i * 31, top + 19 + (i % 2) * 17, 12, c, turns * 120)).join('')}`
     : ''
 }</g>
 <ellipse cx="180" cy="96" rx="72" ry="13" fill="url(#glass8)" stroke="#ffeac4" stroke-width="3"/>
 <path d="M124 114L135 212" stroke="#ffffffae" stroke-linecap="round" stroke-width="6"/>
 ${range(6)
   .map(
     (i) =>
       '<path stroke="#fff6cb" stroke-width="2" d="M236 ' +
       (227 - i * 16) +
       'h' +
       (i === 3 ? 21 : 10) +
       '"/>',
   )
   .join('')}
 ${turns || drops.length === 3 ? group(180, 167, 1, '<path d="M0 22V-93" stroke="#fffbea" stroke-width="7" stroke-linecap="round"/>' + star(0, -98, 17, gold), Math.sin(turns * 6.28) * 22 + 14) : ''}
 ${base != null ? group(68, 199, 1.14, bottle(inks[base])) : ''}
 ${water != null ? group(295, 195, 1.3, bottle(waterColors[water], 1)) : ''}`
    }
    const b = bench(1, steps, 0, '今晚喝什么？', '熊调饮师把三只瓶子推了过来。基底决定夜空的颜色。', glass())
    bases.forEach((v, j) =>
      choice(
        b,
        v,
        () => {
          base = j
          measure()
        },
        bottle(inks[j]),
      ),
    )
    function measure() {
      const b = bench(
        1,
        steps,
        1,
        '倒入 ' + bases[base],
        '杯壁的长刻度是 80 ml。每次倒入 20 ml，过量可以舀回去。',
        glass(),
      )
      const adjust = (d) => {
        dose = Math.min(6, Math.max(0, dose + d))
        b.draw(glass())
        b.note.textContent =
          dose * 20 + ' / 80 ml　' + (dose > 4 ? '稍微多了些' : dose === 4 ? '刚刚好！' : '')
        ok.disabled = dose !== 4
      }
      btn(b.actions, '倒入 20 ml', () => adjust(1))
      btn(b.actions, '舀回 20 ml', () => adjust(-1))
      const ok = btn(b.actions, '加入魔法水', magic, true)
      adjust(0)
    }
    function magic() {
      const b = bench(
        1,
        steps,
        2,
        '滴入三滴魔法水',
        '可混搭。最后一滴决定雪花变成金星、冰晶还是粉色花瓣。',
        glass(),
      )
      waters.forEach((v, j) =>
        choice(
          b,
          v,
          () => {
            water = j
            drops.push(waterColors[j])
            mixColor =
              '#' +
              [1, 3, 5]
                .map((k) =>
                  Math.round(drops.reduce((s, c) => s + parseInt(c.slice(k, k + 2), 16), 0) / drops.length)
                    .toString(16)
                    .padStart(2, '0'),
                )
                .join('')
            b.draw(glass())
            b.note.textContent = drops.map((c) => waters[waterColors.indexOf(c)]).join(' · ')
            if (drops.length === 3) stir()
          },
          bottle(waterColors[j], 1),
        ),
      )
    }
    function stir() {
      const b = bench(
        1,
        steps,
        3,
        '让星光旋起来',
        '按住杯子画圈，把魔法水搅匀。也可以点按钮转动长匙。',
        glass(),
      )
      turn(b, 167, 2, (n) => b.draw(glass(n)), seal, '搅拌')
    }
    function seal() {
      const b = bench(
        1,
        steps,
        4,
        '留住这片极光',
        '在指针进入薄荷色区域时封杯。离开酒吧，看看天色和雪花。',
        glass(2),
      )
      timing(b, '封杯', () => {
        effect('brew', base, water)
        finish(
          1,
          bases[base] + ['星河', '初雪', '晚霞'][water],
          waters[water] + '已经改变了户外的雪。手帐里可以恢复原色。',
          bottle(mixColor, 1),
          brew,
        )
      })
    }
  }
  function bake() {
    const steps = ['配料', '擀面', '压模', '烘烤', '裱花'],
      forms = ['星星', '姜饼人', '圣诞树'],
      frost = ['香草', '莓果', '薄荷']
    let ingredients = [],
      shape = 0,
      lines = [],
      color = cream,
      flavor = 0
    function bowl() {
      return (
        range(ingredients.length)
          .map((i) =>
            circle(118 + i * 57, 167 - (i % 2) * 34, 37, [cream, '#d67b40', '#ffca52'][ingredients[i]]),
          )
          .join('') +
        '<path d="M69 168Q89 266 180 266T291 168Z" fill="url(#red8)" stroke="#ffcf8d" stroke-width="3"/><rect x="62" y="160" width="236" height="17" rx="8" fill="' +
        cream +
        '"/>' +
        range(5)
          .map((i) => star(109 + i * 35, 198, 10, cream))
          .join('')
      )
    }
    const b = bench(0, steps, 0, '调一碗姜香面团', '把三样材料都加进红瓷碗里。', bowl())
    ;['面粉', '姜粉', '蜂蜜'].forEach((name, i) => {
      const k = choice(
        b,
        name,
        () => {
          ingredients.push(i)
          k.disabled = true
          k.append('  ✓')
          b.draw(bowl())
          if (ingredients.length === 3) roll()
        },
        circle(0, 0, 36, [cream, '#d67b40', '#ffca52'][i]),
      )
    })
    function roll() {
      let n = 0,
        start
      const paint = () =>
        '<ellipse cx="180" cy="166" rx="' +
        (71 + n * 12) +
        '" ry="' +
        (55 + n * 11) +
        '" fill="url(#dough8)"/>' +
        group(
          180,
          110 + (n % 2) * 101,
          1,
          '<rect x="-148" y="-9" width="296" height="18" rx="9" fill="#8c452a"/><rect x="-99" y="-25" width="198" height="50" rx="12" fill="url(#gold8)" stroke="#a75e35" stroke-width="3"/><path d="M-86 -12H86" stroke="#fff3" stroke-width="6"/>',
          n % 2 ? 5 : -5,
        )
      const b = bench(0, steps, 1, '擀到半厘米厚', '在面团上来回拖动擀面杖，或按下方按钮。', paint())
      const meter = barMeter(b),
        push = () => {
          n++
          meter(n / 4)
          b.draw(paint())
          b.note.textContent = '面团厚度 ' + (17 - n * 3) + ' mm'
          if (n === 4) cut()
        }
      b.pic.onpointerdown = (e) => {
        b.pic.setPointerCapture(e.pointerId)
        start = point(b.pic, e)
      }
      b.pic.onpointermove = (e) => {
        if (!start || !b.pic.hasPointerCapture(e.pointerId)) return
        const p = point(b.pic, e)
        if (Math.hypot(p.x - start.x, p.y - start.y) > 84) {
          start = p
          push()
        }
      }
      btn(b.actions, '擀一次', push, true)
    }
    function cut() {
      const b = bench(
        0,
        steps,
        2,
        '压出喜欢的形状',
        '选择模具，按在面团上。',
        '<ellipse cx="180" cy="166" rx="119" ry="99" fill="url(#dough8)"/>',
      )
      forms.forEach((v, i) =>
        choice(
          b,
          v,
          () => {
            shape = i
            b.draw(group(180, 163, 2.44, cookie(i, false)))
            b.actions.replaceChildren()
            btn(b.actions, '送入烤箱', oven, true)
            btn(b.actions, '再选一次', cut)
          },
          cookie(i),
        ),
      )
    }
    function oven() {
      const b = bench(
        0,
        steps,
        3,
        '烤到金黄',
        '指针进入薄荷色区域时取出。错过了也没关系，小兔会帮你再烤一盘。',
        '<rect x="31" y="66" width="298" height="213" rx="31" fill="url(#red8)" stroke="#ffcd91" stroke-width="4"/><rect x="48" y="113" width="264" height="145" rx="17" fill="#512439"/>' +
          circle(68, 90, 11, gold) +
          circle(104, 90, 11, gold) +
          text(254, 96, '180 °C', 19) +
          group(180, 188, 1.48, cookie(shape, false)) +
          '<rect x="64" y="228" width="232" height="7" rx="3" fill="#ff9954"/>',
      )
      timing(b, '取出姜饼', ice)
    }
    function ice() {
      const inside = (x, y) => {
        const a = (x - 180) / 2.52,
          b = (y - 166) / 2.52
        if (shape === 0) {
          const v = Math.atan2(a, -b)
          return Math.hypot(a, b) < 17 + 17 * Math.max(0, Math.cos(v * 5)) ** 2
        }
        if (shape === 1)
          return (
            Math.hypot(a, b + 24) < 13 ||
            Math.hypot(a * 0.43, b + 6) < 9 ||
            Math.hypot(a, b - 6) < 12 ||
            Math.hypot(Math.abs(a) - b * 0.68, b * 0.4 - 8) < 7
          )
        return b >= -35 && b < 25 && Math.abs(a) < (b + 43) * 0.39 + 3
      }
      const paint = () =>
        group(180, 166, 2.52, cookie(shape, false)) + lines.map(([x, y, c]) => circle(x, y, 5, c)).join('')
      const b = bench(
        0,
        steps,
        4,
        '亲手画糖霜',
        '选颜色，在饼干上点或拖动。至少点缀三处，也可以请小兔帮你画。',
        paint(),
      )
      const colors = row(b.actions)
      frost.forEach((name, i) =>
        btn(
          colors,
          name,
          () => {
            flavor = i
            color = [cream, inks[0], inks[1]][i]
            b.note.textContent = name + '糖霜'
          },
          false,
          '<span class="swatch" style="--swatch:' + [cream, inks[0], inks[1]][i] + '"></span>',
        ),
      )
      const update = () => {
        b.draw(paint())
        doneBtn.disabled = lines.length < 3
        b.note.textContent = frost[flavor] + '糖霜 · ' + lines.length + ' 颗'
      }
      const draw = (e) => {
        const { x, y } = point(b.pic, e)
        if (inside(x, y) && lines.length < 360) {
          lines.push([x, y, color])
          update()
        }
      }
      b.pic.onpointerdown = (e) => {
        b.pic.setPointerCapture(e.pointerId)
        draw(e)
      }
      b.pic.onpointermove = (e) => {
        if (b.pic.hasPointerCapture(e.pointerId)) draw(e)
      }
      const tools = row(b.actions)
      btn(tools, '小兔点缀', () => {
        for (let y = 90; y < 245; y += 22)
          for (let x = 114; x < 247; x += 22)
            if (inside(x, y) && lines.length < 360) lines.push([x, y, color])
        update()
      })
      btn(tools, '重画', () => {
        lines = []
        update()
      })
      const doneBtn = btn(
        b.actions,
        '装进饼干罐',
        () => {
          if (lines.length < 3) return
          state.cookie = [shape, flavor, lines]
          effect('cookie', ...state.cookie)
          finish(
            0,
            frost[flavor] + forms[shape],
            '小兔把你的姜饼放在了柜台上，还留了一块给地球的小朋友。',
            cookie(shape, false) +
              lines.map(([x, y, c]) => circle((x - 180) / 2.52, (y - 166) / 2.52, 2, c)).join(''),
            bake,
          )
        },
        true,
      )
      update()
    }
  }
  function factory() {
    const steps = ['接单', '找礼物', '折包装', '系丝带', '分拣'],
      toys = ['小熊', '积木', '八音盒'],
      paper = ['松针绿', '冬莓红', '午夜蓝'],
      paperColors = ['#25997f', '#d83e50', '#4071b4'],
      ribbon = ['金色', '银色', '玫瑰色'],
      ribbonColors = ['#ffce65', '#e0faff', '#ff87a5'],
      towns = ['海边', '森林', '雪山']
    const order = state.orders,
      code = [order % 3, (order * 2 + 1) % 3, (Math.floor(order / 3) + order + 1) % 3, (order + 2) % 3]
    const ticket =
      toys[code[0]] + ' · ' + paper[code[1]] + '纸 · ' + ribbon[code[2]] + '缎带 · ' + towns[code[3]]
    const props = [
      face('bear'),
      '<rect x="-37" y="0" width="36" height="36" fill="#f98d68"/><rect x="1" width="36" height="36" fill="#44baa9"/><path fill="#ffdb76" d="M-37 -3L0 -40L37 -3Z"/>',
      parcel('#9661aa', gold, false) + text(0, -26, '♫', 35),
    ]
    const b = bench(
      2,
      steps,
      0,
      '订单 № ' + String(order + 1).padStart(3, '0'),
      '小熊把地球来的订单交给你。核对礼物、包装、丝带和目的地。',
      group(180, 160, 2.1, envelope(red)),
    )
    b.note.textContent = ticket
    btn(b.actions, '接下这份订单', () => pick(1), true)
    const wrong = ['这位小朋友想要的是', '请换一张', '请换成', '雪橇应该开往']
    function pick(n) {
      const a = n - 1,
        c = paperColors[code[1]],
        r = ribbonColors[code[2]]
      const label = [toys, paper, ribbon, towns][a]
      const b = bench(
        2,
        steps,
        n,
        ['从货架取件', '挑选包装纸', '选对丝带', '送往哪个站台？'][a],
        ticket,
        group(
          180,
          163,
          2.08,
          [parcel('#9b6549', null, false), props[code[0]], parcel(c, null, false), parcel(c, r, true)][a],
        ),
      )
      label.forEach((v, i) =>
        choice(
          b,
          v,
          () => {
            if (code[a] !== i) {
              b.note.textContent = wrong[a] + label[code[a]] + '，再试试。'
              return
            }
            if (n === 1) pick(2)
            if (n === 2) fold()
            if (n === 3) {
              b.msg.textContent = '丝带要系在正中。等指针进入薄荷色区域时，打上蝴蝶结。'
              b.note.textContent = ''
              b.actions.replaceChildren()
              b.draw(group(180, 163, 2.1, parcel(c, r, false)))
              timing(b, '打结', () => pick(4))
            }
            if (n === 4) {
              state.orders++
              state.box = [code[0], code[1], code[2]]
              effect('gift', ...state.box)
              finish(
                2,
                '第 ' + state.orders + ' 份礼物',
                ribbon[code[2]] +
                  '丝带的' +
                  toys[code[0]] +
                  '已放到广场树下，等待送往' +
                  v +
                  '。下一单的要求会变哦。',
                parcel(c, r),
                factory,
              )
            }
          },
          [
            props[i],
            parcel(paperColors[i], null, false),
            '<path d="M-37 24Q-23 -44 0 0T37 -23" fill="none" stroke="' +
              ribbonColors[i] +
              '" stroke-width="16"/>',
            envelope(inks[i]),
          ][a],
        ),
      )
    }
    function fold() {
      const open = [true, true, true, true],
        labels = ['上', '右', '下', '左']
      const paint = () =>
        group(
          180,
          164,
          1,
          '<rect x="-55" y="-55" width="110" height="110" rx="6" fill="#ffe6bd"/>' +
            props[code[0]] +
            labels
              .map((v, i) =>
                group(
                  0,
                  0,
                  1,
                  '<g data-hit="' +
                    i +
                    '"><path stroke="#ffe6ae" stroke-width="2" fill="' +
                    paperColors[code[1]] +
                    '" d="M-55 -55H55L43 ' +
                    (open[i] ? -102 : 4) +
                    'H-43Z"/>' +
                    star(0, open[i] ? -78 : -28, 10) +
                    '</g>',
                  90 * i,
                ),
              )
              .join(''),
        )
      const b = bench(2, steps, 2, '折好四片包装纸', '点纸上的金星，把四面都折进来。', paint())
      const foldOne = (i) => {
        if (!open[i]) return
        open[i] = false
        b.draw(paint())
        buttons[i].disabled = true
        if (open.every((v) => !v)) pick(3)
      }
      const tools = row(b.actions),
        buttons = labels.map((v, i) => btn(tools, '折' + v, () => foldOne(i)))
      b.pic.onclick = (e) => {
        const i = e.target.closest('[data-hit]')?.dataset.hit
        if (i != null) foldOne(+i)
      }
    }
  }
  function mail() {
    const steps = ['写心愿', '收集星光', '盖邮戳'],
      b = bench(
        3,
        steps,
        0,
        '写给地球的一封信',
        '你的愿望只留在当前浏览器里。',
        group(180, 162, 2.35, envelope(red)),
      )
    const input = el(b.actions, '', 'textarea')
    input.maxLength = 80
    input.placeholder = '今年冬天，我希望……'
    input.setAttribute('aria-label', '我的圣诞愿望')
    btn(
      b.actions,
      '装进信封',
      () => {
        const wish = input.value.trim()
        if (!wish) {
          b.note.textContent = '先写下一句愿望吧。'
          return
        }
        collect(wish)
      },
      true,
    )
    if (state.wishes.length) btn(b.actions, '读读寄过的信', archive)
    function collect(wish) {
      const marks = [
        [76, 94],
        [183, 66],
        [287, 116],
        [268, 232],
        [88, 236],
      ]
      let n = 0
      const paint = () =>
        group(180, 165, 1.42, envelope(red)) +
        marks
          .map(([x, y], i) =>
            i < n
              ? star(137 + i * 21, 220, 8)
              : '<g data-hit="' +
                i +
                '">' +
                circle(x, y, 24, i === n ? '#ffbb5d46' : '#8673ab55') +
                star(x, y, 21, i === n ? '#ffe184' : '#a6a2d0') +
                text(x, y + 5, i + 1, 13, '#59304b') +
                '</g>',
          )
          .join('')
      const b = bench(3, steps, 1, '给信封装上星光', '依次点击亮起的五颗星，把愿望交给收集器。', paint())
      function take(i) {
        if (i !== n) {
          b.note.textContent = '先点 ' + (n + 1) + ' 号金星。'
          return
        }
        n++
        if (n === 5) return stamp(wish)
        b.draw(paint())
        b.note.textContent = '收集星光 ' + n + ' / 5'
      }
      b.pic.onclick = (e) => {
        const i = e.target.closest('[data-hit]')?.dataset.hit
        if (i != null) take(+i)
      }
      const actions = row(b.actions)
      ;[3, 1, 5, 4, 2].forEach((k) => {
        btn(actions, '✦ ' + k, () => take(k - 1))
      })
    }
    function stamp(wish) {
      const b = bench(
        3,
        steps,
        2,
        '选一枚魔法邮戳',
        '每一封信，都会在广场圣诞树上亮起一颗星。',
        group(180, 164, 2.35, envelope(gold)),
      )
      ;['爱与勇气', '平安喜乐', '奇遇成真'].forEach((v, i) =>
        choice(
          b,
          v,
          () => {
            state.wishes.unshift(wish)
            state.wishes = state.wishes.slice(0, 30)
            state.seal = i
            effect('wish', i)
            finish(3, v, '愿望已经挂上圣诞树。你可以在手帐里重读最近 30 封信。', envelope(inks[i]), mail)
          },
          envelope(inks[i]),
        ),
      )
    }
  }
  function snowGame() {
    let score = 0
    const b = bench(
      4,
      ['雪人的小游戏'],
      0,
      '接住六片雪花',
      '观察亮起的雪花，点它所在的那一栏。雪花落地后会在另一栏重新出现。',
      '',
    )
    let lane = -1,
      t0 = 0,
      frame
    function showLane() {
      lane = (lane + 1 + Math.floor(Math.random() * 2)) % 3
      t0 = performance.now()
      b.draw(
        group(180, 250, 1.12, face('snow')) +
          [0, 1, 2]
            .map(
              (i) =>
                '<g data-hit="' +
                i +
                '"><rect x="' +
                (25 + 106 * i) +
                '" y="48" width="98" height="239" rx="14" fill="#defaff0c" stroke="#ffffff30"/>' +
                (lane === i ? '<g id="flake8">' + group(74 + i * 106, 74, 0.62, snowflake) + '</g>' : '') +
                '</g>',
            )
            .join(''),
      )
    }
    const meter = barMeter(b)
    function hit(i) {
      if (i !== lane) {
        b.note.textContent = '看亮起的那一栏！'
        return
      }
      score++
      meter(score / 6)
      b.note.textContent = '接住了 ' + score + ' / 6 片'
      if (score === 6) {
        stop()
        leave(() => {
          effect('flurry')
          award(10, '初雪收藏家')
        })
      } else showLane()
    }
    function tick() {
      let d = (performance.now() - t0) / 2100
      if (d >= 1) {
        showLane()
        d = 0
      }
      $('flake8')?.setAttribute('transform', 'translate(0 ' + d * 171 + ')')
      frame = requestAnimationFrame(tick)
    }
    showLane()
    tick()
    active = () => cancelAnimationFrame(frame)
    b.pic.onclick = (e) => {
      const i = e.target.closest('[data-hit]')?.dataset.hit
      if (i != null) hit(+i)
    }
    const tools = row(b.actions)
    ;['左边', '中间', '右边'].forEach((v, i) => btn(tools, v, () => hit(i)))
  }
  function bells() {
    let seq = range(5).map(() => Math.floor(Math.random() * 3)),
      input = [],
      playing = false,
      timer,
      ctx
    const b = bench(
      4,
      ['钟塔的回声'],
      0,
      '敲响圣诞钟',
      '记住亮起的五声钟，按相同顺序敲回去。可以反复试听。',
      '',
    )
    const paint = (k) =>
      b.draw(
        [0, 1, 2]
          .map(
            (i) =>
              '<g data-hit="' +
              i +
              '">' +
              circle(72 + i * 108, 158, 48, i === k ? '#ffdb7499' : '#100c3055') +
              group(72 + i * 108, 157, i === k ? 1.25 : 0.95, bell, i === k ? 18 : 0) +
              text(72 + i * 108, 239, ['低音', '中音', '高音'][i]) +
              '</g>',
          )
          .join(''),
      )
    const sound = (k) => {
      paint(k)
      try {
        ctx ??= new (window.AudioContext||window.webkitAudioContext)()
        const o = ctx.createOscillator(),
          g = ctx.createGain()
        o.frequency.value = [523.25, 659.25, 784][k]
        g.gain.value = 0.12
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5)
        o.connect(g).connect(ctx.destination)
        o.start()
        o.stop(ctx.currentTime + 0.51)
      } catch {}
    }
    function listen() {
      if (playing) return
      playing = true
      input = []
      b.note.textContent = '听听看……'
      let i = 0
      function one() {
        if (i === 5) {
          playing = false
          paint(-1)
          b.note.textContent = '轮到你啦！'
          return
        }
        sound(seq[i++])
        timer = setTimeout(() => {
          paint(-1)
          timer = setTimeout(one, 240)
        }, 510)
      }
      one()
    }
    function hit(k) {
      if (playing) return
      sound(k)
      if (seq[input.length] !== k) {
        input = []
        b.note.textContent = '音符跑掉了，再从头敲一次。'
        return
      }
      input.push(k)
      b.note.textContent = '♫  ' + input.length + '/5'
      if (input.length === 5)
        leave(() => {
          effect('bells')
          award(9, '钟塔乐师')
        })
    }
    paint(-1)
    btn(b.actions, '播放旋律', listen, true)
    const t = row(b.actions)
    ;['低', '中', '高'].forEach((v, i) => btn(t, v, () => hit(i)))
    b.pic.onclick = (e) => {
      const i = e.target.closest('[data-hit]')?.dataset.hit
      if (i != null) hit(+i)
    }
    active = () => {
      clearTimeout(timer)
      ctx?.close()
    }
  }
  function island(i) {
    if (i === 2 || i === 3) {
      leave(() => ride(i))
      return
    }
    if (i === 4) {
      const paint = (n) =>
        '<path d="M120 265L142 144H218L240 265Z" fill="#c97949" stroke="#fff0c7" stroke-width="7"/>' +
        group(
          180,
          151,
          1,
          range(4)
            .map((j) =>
              group(
                0,
                0,
                1,
                '<path d="M0 0V-94H30L15 -27Z" fill="url(#red8)" stroke="#fff4c9" stroke-width="4"/>',
                90 * j,
              ),
            )
            .join('') + circle(0, 0, 17, gold),
          n * 360,
        )
      const b = bench(
        4,
        ['姜饼风车村'],
        0,
        '转动糖霜风车',
        '沿着叶片画两个圈，让糖霜像雪一样落下。再转一次就能停下。',
        paint(0),
      )
      turn(
        b,
        151,
        2,
        (n) => b.draw(paint(n)),
        () =>
          leave(() => {
            localMagic(i)
            award(8, '糖霜风车')
          }),
        '转动',
      )
      return
    }
    let count = 0
    const dots = [
      [86, 209],
      [139, 131],
      [181, 185],
      [223, 87],
      [282, 150],
    ]
    function paint() {
      return (
        '<polyline stroke="#ffda83" stroke-width="3" fill="none" points="' +
        dots
          .slice(0, count)
          .map((p) => p.join(','))
          .join(' ') +
        '"/>' +
        dots
          .map(
            ([x, y], j) =>
              '<g data-hit="' +
              j +
              '">' +
              circle(x, y, 25, j === count ? '#fff8ab55' : '#332954') +
              star(x, y, 20, j <= count ? gold : '#7a7aaa') +
              text(x, y + 5, j + 1, 14, '#412638') +
              '</g>',
          )
          .join('')
      )
    }
    const b = bench(4, ['星愿城堡'], 0, '唤醒星光穹顶', '依次点亮五颗星，切换城堡穹顶和金色的雪。', paint())
    function hit(i) {
      if (i !== count) return
      count++
      b.draw(paint())
      if (count === 5)
        leave(() => {
          localMagic(1)
          award(5, '穹顶守护者')
        })
    }
    b.pic.onclick = (e) => {
      const i = e.target.closest('[data-hit]')?.dataset.hit
      if (i != null) hit(+i)
    }
    btn(b.actions, '连接下一颗星', () => hit(count), true)
  }
  function carousel() {
    const r = show('旋转木马', 0, 'talking', 'The Midnight Carousel')
    el(r, '', 'p', '选一匹小马，坐在马背上看广场。途中可以拖动画面环顾四周，切换快慢，按 E 或点按钮下马。')
    const actions = row(r)
    ;['冬莓', '蜜糖', '薄荷'].forEach((name, i) =>
      btn(
        actions,
        name + '号',
        () => leave(() => ride(5, i)),
        false,
        '<span class="swatch" style="--swatch:' + ['#da4355', '#ffb048', '#4cecb8'][i] + '"></span>　',
      ),
    )
  }
  return {
    journal, save, ending, canEnd,
    talk,
    award,
    notify,
    state,
    shop: (i) => [bake, brew, factory, mail][i](),
    carousel,
    island,
    bells,
    snowGame,
    archive,
  }
}
