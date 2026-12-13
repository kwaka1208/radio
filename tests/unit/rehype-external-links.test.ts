import { describe, expect, it } from 'vitest';

import rehypeExternalLinks from '../../src/lib/rehype-external-links.mjs';

type HastNode = {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: Array<HastNode>;
};

function linkTo(href: string): HastNode {
  return { type: 'element', tagName: 'a', properties: { href }, children: [] };
}

function run(href: string): HastNode {
  const link = linkTo(href);
  const tree: HastNode = {
    type: 'root',
    children: [{ type: 'element', tagName: 'p', children: [link] }]
  };
  rehypeExternalLinks()(tree);
  return link;
}

describe('rehypeExternalLinks', () => {
  it('opens external http(s) links in a new tab', () => {
    for (const href of ['https://example.com/a', 'http://example.com']) {
      const link = run(href);
      expect(link.properties?.target).toBe('_blank');
      expect(link.properties?.rel).toEqual(['noopener', 'noreferrer']);
    }
  });

  it('leaves links to this site untouched', () => {
    const link = run('https://radio.crssrds.jp/rss.xml');
    expect(link.properties?.target).toBeUndefined();
  });

  it('leaves relative links, anchors and mailto untouched', () => {
    for (const href of ['/about', '#top', 'mailto:a@example.com']) {
      expect(run(href).properties?.target).toBeUndefined();
    }
  });

  it('treats other crssrds.jp subdomains as external', () => {
    expect(run('https://blog.crssrds.jp/be-global/').properties?.target).toBe(
      '_blank'
    );
  });
});
