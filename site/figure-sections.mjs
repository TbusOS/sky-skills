// 两个图集页共用的分组。from:整份源码文件都归这组;hue:这组格子和小图标用哪个低饱和色。
export const SECTIONS = [
  { id: 'scenes', hue: 'clay', from: ['interaction', 'scenes'], en: 'Scenes and interaction', zh: '场景和交互', noteEn: 'A trip in six frames, six touches side by side, who waits for whom. Drawn with phones, bus stops and coffee, because everyone has met those.', noteZh: '一趟路分六格，六种手势并排，谁在等谁。用手机、公交站、咖啡来画，因为人人都见过。' },
  { id: 'product', hue: 'sand', from: ['program', 'product'], en: 'Product and business', zh: '产品和经营', noteEn: 'A container at sea, cash under water, a quote taken apart, a week told in one board.', noteZh: '一柜货怎么走、钱什么时候回来、报价怎么拆、这一周做了什么。' },
  { id: 'structure', hue: 'sage', from: ['body', 'structure'], en: 'Mechanical and industrial design', zh: '结构和工业设计', noteEn: 'Heat, boxes, moulds, corners, tolerance stacks. Dimensions, torque, temperature and strain are computed in the source.', noteZh: '散热、装箱、模具、圆角、公差链。尺寸、扭矩、温度、应变都在源码里算出来。' },
  { id: 'hardware', hue: 'mist', from: ['silicon', 'signal', 'hardware'], en: 'Electronics, light, sound, radio', zh: '电路、光、声、无线', noteEn: 'Things that already have a colour or a shape in physics: spectra, beams, rails, eyes. Curves come from formulas, not from the hand.', noteZh: '物理上本来就有颜色和形状的东西：频谱、波束、电源轨、眼图。曲线按公式算，不是手描的。' },
  { id: 'software', hue: 'teal', from: ['diagrams', 'agents', 'software'], en: 'Software and agents', zh: '软件和 AI agent', noteEn: 'Structure, waiting, failure and cost, for services and for the agents that now write them.', noteZh: '结构、等待、故障和开销：画服务，也画现在帮着写服务的 agent。' },
  { id: 'screens', hue: 'plum', from: ['charts', 'data-ui'], en: 'Data and screens', zh: '数据和界面', noteEn: 'Numbers that make one point each, and screens that look like screens.', noteZh: '一张图只说一个数的意思；界面图要像真的界面。' },
  { id: 'kernel', hue: 'mist', from: ['kernel', 'memory-display'], en: 'Kernel, memory and display', zh: '内核、内存和显示', noteEn: 'Where the bytes live, who moves them, and what the panel sees at the end.', noteZh: '字节在哪、谁在搬、屏幕最后看到什么。' },
  { id: 'inside', hue: 'sage', from: ['inside'], en: 'Looking inside', zh: '看进里面去', noteEn: 'Cut it, open it, pull it apart, zoom in.', noteZh: '切开、打开、拆散、放大。' },
  { id: 'judgement', hue: 'rose', from: ['judgement'], en: 'Judgement and coverage', zh: '判断和覆盖', noteEn: 'Which path is blocked where, what no check catches, and where the findings went.', noteZh: '哪条路被哪一关拦下、哪种问题没人查、查出来的都去哪了。' },
];
/** 手机上图不缩小、改成左右拖:最小的字按 9px 算出图该多宽。 */
export const panW = svg => { const w = +svg.match(/viewBox="([^"]+)"/)[1].split(/\s+/)[2], m = Math.min(...[...svg.matchAll(/font-size="([\d.]+)"/g)].map(x => +x[1]), 16); return Math.ceil(w * 9.1 / m / 10) * 10; };
export const T = (en, zh) => `<span class="lang-en">${en}</span><span class="lang-zh">${zh}</span>`;
export const plain = s => s.replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/g, ' ').replace(/\s+/g, ' ').trim();
/** 分组格子上的小图,24 线条风,一处重色。 */
export const GLYPH = {
  scenes: '<path d="M4,50 H76"/><rect x="12" y="14" width="34" height="24" rx="4"/><path d="M29,38 V50"/><circle class="b" cx="60" cy="42" r="8"/>',
  product: '<path d="M4,52 V36 h12 v16 z M24,52 V24 h12 v28 z M64,52 V6 h12 v46 z"/><path class="b" d="M44,52 V14 h12 v38 z"/>',
  screens: '<rect x="2" y="6" width="76" height="46" rx="7"/><path d="M2,18 H78"/><path class="s" d="M12,42 L28,32 L42,37 L68,24"/>',
  structure: '<rect x="14" y="18" width="52" height="34" rx="6"/><path class="s" d="M14,8 H66 M14,4 V12 M66,4 V12"/>',
  hardware: '<path d="M2,44 H14 V26 H28 V44 H42 V26 H56 V44 H78"/><path class="s" d="M14,14 H56 M14,8 V20 M56,8 V20"/>',
  software: '<circle cx="14" cy="12" r="6"/><circle cx="14" cy="46" r="6"/><path d="M14,18 V40"/><circle class="b" cx="60" cy="22" r="6"/><path class="s" d="M60,28 C60,42 36,38 20,44"/>',
  kernel: '<rect x="2" y="18" width="76" height="24" rx="5"/><path d="M22,18 V42 M56,18 V42"/><rect class="b" x="22" y="18" width="34" height="24"/>',
  inside: '<path d="M40,2 L70,13 L40,24 L10,13 Z"/><path d="M10,41 L40,52 L70,41 L40,30 Z"/><path class="s" d="M10,27 L40,38 L70,27 L40,16 Z"/>',
  judgement: '<circle cx="12" cy="14" r="5"/><circle cx="40" cy="14" r="5"/><circle cx="68" cy="14" r="5"/><circle cx="12" cy="42" r="5"/><circle class="b" cx="40" cy="42" r="5"/><circle cx="68" cy="42" r="5"/>',
};
