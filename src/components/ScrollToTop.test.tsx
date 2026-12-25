import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { beforeEach, expect, test, vi } from 'vitest';
import ScrollToTop from './ScrollToTop';

beforeEach(() => {
    window.scrollTo = vi.fn();
});

const renderAt = (path: string) =>
    render(
        <MemoryRouter initialEntries={[path]}>
            <ScrollToTop />
        </MemoryRouter>,
    );

test('scrolls to the top on load', () => {
    renderAt('/');
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
});

test('leaves the position alone for an anchor link', () => {
    renderAt('/#slide');
    expect(window.scrollTo).not.toHaveBeenCalled();
});
