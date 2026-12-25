import { h, s, svg, txt, say, wire, type Mount } from '../dom';
const S = {
  en: { v: 'Gate voltage', off: 'Below the threshold there is no path between source and drain. The switch is open.', on: 'The gate’s field has pulled electrons up under the oxide. They form a channel, and current flows. The switch is closed.', src: 'source', drn: 'drain', gate: 'gate', ox: 'insulator', body: 'p-type silicon', label: 'Cross-section of an nMOS transistor' },
  ar: { v: 'الفولت على الـ Gate', off: 'أقل من الحد المطلوب، فمفيش سكة بين الـ source والـ drain. المفتاح فاصل.', on: 'مجال الـ gate سحب الإلكترونات لفوق تحت الطبقة العازلة، فعملوا قناة والتيار مشي. المفتاح موصّل.', src: 'source', drn: 'drain', gate: 'gate', ox: 'عازل', body: 'p-type silicon', label: 'مقطع في nMOS transistor' },
};
const mount: Mount = (el, lang) => {
  const w = S[lang], st = h('div'), out = say(), num = h('span', { class: 'ltr' });
  const r = h('input', { type: 'range', min: 0, max: 100, value: 0, oninput: () => draw() });
  function draw() {
    const v = +r.value / 100, on = v > 0.4, k = Math.max(0, (v - 0.4) / 0.6);
    num.textContent = `${v.toFixed(2)} V`;
    st.replaceChildren(svg(480, 300, w.label,
      s('rect', { x: 20, y: 130, width: 440, height: 150, class: 'box' }),
      s('path', { d: 'M50 130h110v44q0 14-14 14H64q-14 0-14-14z', fill: 'var(--cold)', opacity: 0.55 }), s('path', { d: 'M320 130h110v44q0 14-14 14h-82q-14 0-14-14z', fill: 'var(--cold)', opacity: 0.55 }),
      s('rect', { x: 160, y: 118, width: 160, height: 12, fill: 'var(--muted)' }), s('rect', { x: 160, y: 78, width: 160, height: 40, rx: 3, class: `box${on ? ' on' : ''}` }),
      s('rect', { x: 160, y: 130, width: 160, height: 4 + 12 * k, fill: 'var(--cold)', opacity: on ? 0.55 : 0 }),
      wire('M105 40V130', on, false), wire('M375 40V130', on, false), wire('M240 40V78', v > 0, false), on ? wire(`M105 150H375`, true) : null,
      ...Array.from({ length: 9 }, (_, i) => s('circle', { cx: 175 + i * 16, cy: on ? 139 : 238 - (v / 0.4) * 60 - (i % 3) * 12, r: 4, fill: 'var(--cold)', style: 'transition:cy .3s' })),
      txt(105, 28, w.src), txt(240, 28, w.gate), txt(375, 28, w.drn), txt(240, 104, `${v.toFixed(2)} V`, { class: 'm' }), txt(105, 178, 'n'), txt(375, 178, 'n'), txt(240, 268, w.body, { class: 'dim' }), txt(420, 112, w.ox, { class: 'dim', style: 'font-size:13px' })));
    out.textContent = on ? w.on : w.off;
  }
  el.append(st, h('div', { class: 'row' }, h('label', {}, w.v, r, num)), out); draw();
};
export default mount;
