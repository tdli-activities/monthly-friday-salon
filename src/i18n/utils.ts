import { defaultLang, type Lang } from './ui';

// 站点部署在 GitHub Pages 的二级路径下（astro.config.mjs 的 base）
const base = import.meta.env.BASE_URL.replace(/\/+$/, '');

export function withBase(path: string): string {
  return base + (path.startsWith('/') ? path : `/${path}`);
}

function stripBase(pathname: string): string {
  if (base && (pathname === base || pathname.startsWith(`${base}/`))) {
    return pathname.slice(base.length) || '/';
  }
  return pathname;
}

export function getLangFromUrl(url: URL): Lang {
  const seg = stripBase(url.pathname).split('/').filter(Boolean)[0];
  if (seg === 'en' || seg === 'zh') return seg;
  return defaultLang;
}

export function otherLang(lang: Lang): Lang {
  return lang === 'en' ? 'zh' : 'en';
}

export function switchLangPath(pathname: string, target: Lang): string {
  const parts = stripBase(pathname).split('/').filter(Boolean);
  if (parts[0] === 'en' || parts[0] === 'zh') {
    parts[0] = target;
  } else {
    parts.unshift(target);
  }
  return withBase(`/${parts.join('/')}/`);
}
