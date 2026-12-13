// Rehype plugin that opens external links in a new tab. Any `<a>` whose href
// is an absolute http(s) URL on a host other than this site gets
// `target="_blank"` and `rel="noopener noreferrer"`. Relative links, anchors,
// mailto: and links to this site itself are left untouched.
const SITE_HOST = 'radio.crssrds.jp';

function isExternal(href) {
  if (typeof href !== 'string' || !/^https?:\/\//i.test(href)) {
    return false;
  }
  try {
    return new URL(href).hostname !== SITE_HOST;
  } catch {
    return false;
  }
}

function transform(node) {
  if (
    node.type === 'element' &&
    node.tagName === 'a' &&
    isExternal(node.properties?.href)
  ) {
    node.properties.target = '_blank';
    node.properties.rel = ['noopener', 'noreferrer'];
  }
  node.children?.forEach(transform);
}

export default function rehypeExternalLinks() {
  return (tree) => {
    transform(tree);
  };
}
