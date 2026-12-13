export const CDN_BASES = {
  jsdelivr: 'https://cdn.jsdelivr.net/',
  jsdmirror: 'https://cdn.jsdmirror.com/',
};

export const DEFAULT_CDN_PROFILE = 'jsdelivr';
export const DEFAULT_CDN_BASE = CDN_BASES[DEFAULT_CDN_PROFILE];

// 本脚本自身所在的仓库（fork 后静态站页面与图标改由该仓库提供）
export const SELF_REPO_SLUG = 'YHuanheg/bili-data-statistic';

const normalizeCdnBase = (value) => {
  const text = String(value || '').trim();
  if (!text) return '';
  return text.endsWith('/') ? text : `${text}/`;
};

export const resolveCdnBase = (profileOrBase) => {
  const text = String(profileOrBase || '').trim();
  if (!text) return DEFAULT_CDN_BASE;
  if (CDN_BASES[text]) return CDN_BASES[text];
  return normalizeCdnBase(text) || DEFAULT_CDN_BASE;
};

const buildNpmUrl = (base, path) => `${base}npm/${path}`;
const buildGhUrl = (base, path) => `${base}gh/${path}`;

// 运行时由页面上下文动态注入的脚本（echarts、echarts-wordcloud、html2canvas）
// 可能被网络策略或 CDN 屏蔽，因此给出多条候选线路：
// 当前线路 → 另一条镜像线路 → npmmirror。
export const buildRuntimeScriptCandidates = (profileOrBase, npmPath, npmmirrorPath) => {
  const primary = resolveCdnBase(profileOrBase);
  const mirror = primary.includes('jsdmirror.com') ? CDN_BASES.jsdelivr : CDN_BASES.jsdmirror;
  const candidates = [buildNpmUrl(primary, npmPath), buildNpmUrl(mirror, npmPath)];
  if (npmmirrorPath) {
    candidates.push(`https://registry.npmmirror.com/${npmmirrorPath}`);
  }
  return Array.from(new Set(candidates));
};

export const createCdnUrls = (profileOrBase) => {
  const base = resolveCdnBase(profileOrBase);
  return {
    base,
    vueGlobalProd: buildNpmUrl(base, 'vue@3/dist/vue.global.prod.js'),
    naiveUiProd: buildNpmUrl(base, 'naive-ui@2/dist/index.prod.js'),
    biliDataManager: buildGhUrl(base, 'ZBpine/bili-data-manager@26c45a54a832157dcdc623487102e16f5e043f56/dist/bili-data-manager.min.js'),
    staticHtmlDefault: buildGhUrl(base, `${SELF_REPO_SLUG}@main/docs/index.html`),
    staticHtmlCn: buildGhUrl(base, `${SELF_REPO_SLUG}@main/docs/cn/index.html`),
    favicon: buildGhUrl(base, `${SELF_REPO_SLUG}@main/docs/favicon.ico`),
    echarts: buildNpmUrl(base, 'echarts@6/dist/echarts.min.js'),
    echartsCandidates: buildRuntimeScriptCandidates(
      base,
      'echarts@6/dist/echarts.min.js',
      'echarts/latest/files/dist/echarts.min.js',
    ),
    echartsWordcloud: buildNpmUrl(base, 'echarts-wordcloud@2/dist/echarts-wordcloud.min.js'),
    wordcloudCandidates: buildRuntimeScriptCandidates(
      base,
      'echarts-wordcloud@2/dist/echarts-wordcloud.min.js',
      'echarts-wordcloud/latest/files/dist/echarts-wordcloud.min.js',
    ),
    html2canvas: buildNpmUrl(base, 'html2canvas@1.4.1/dist/html2canvas.min.js'),
    html2canvasCandidates: buildRuntimeScriptCandidates(
      base,
      'html2canvas@1.4.1/dist/html2canvas.min.js',
      'html2canvas/1.4.1/files/dist/html2canvas.min.js',
    ),
    jiebaWasm: buildNpmUrl(base, 'jieba-wasm@2.4.0/pkg/web/jieba_rs_wasm.js'),
  };
};

export const resolveRuntimeCdnBase = () => {
  if (typeof globalThis !== 'undefined') {
    const fromWindow = normalizeCdnBase(globalThis.__BDS_CDN_BASE__);
    if (fromWindow) return fromWindow;
  }
  if (typeof __BDS_PROFILE_CDN_BASE__ !== 'undefined') {
    const fromBuild = normalizeCdnBase(__BDS_PROFILE_CDN_BASE__);
    if (fromBuild) return fromBuild;
  }
  return DEFAULT_CDN_BASE;
};

export const runtimeCdnBase = resolveRuntimeCdnBase();
export const runtimeCdnUrls = createCdnUrls(runtimeCdnBase);
