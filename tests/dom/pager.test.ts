// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { el, pager } from '../../src/ui';

describe('pager', () => {
  it('puts each card on its own page, extra on the last, finish shown only on the last page', () => {
    const scene = el(`<div class="scene"><div class="a"></div><div class="b"></div><button class="x">x</button><button class="go">go</button></div>`);
    document.body.appendChild(scene);
    const finish = scene.querySelector<HTMLButtonElement>('.go')!;
    pager(scene, [scene.querySelector<HTMLElement>('.a')!, scene.querySelector<HTMLElement>('.b')!], finish, scene.querySelector<HTMLElement>('.x'));
    const pages = [...scene.querySelectorAll('.pg-page')];
    expect(scene.classList.contains('paged')).toBe(true);
    expect(pages).toHaveLength(2);
    expect(pages[0].querySelector('.a')).not.toBeNull();
    expect(pages[1].querySelector('.b')).not.toBeNull();
    expect(pages[1].querySelector('.x')).not.toBeNull();
    expect(scene.querySelectorAll('.pg-dot')).toHaveLength(2);
    expect(finish.closest('.pg-foot')).not.toBeNull();
    expect(finish.classList.contains('hidden')).toBe(true);
    expect(scene.querySelector('.btn-pg-next')!.classList.contains('hidden')).toBe(false);
  });
});
