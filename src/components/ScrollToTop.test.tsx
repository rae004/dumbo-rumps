import { render } from '@testing-library/react';
import { beforeEach, expect, test, vi } from 'vitest';
import ScrollToTop from './ScrollToTop';

beforeEach(() => {
    window.scrollTo = vi.fn();
    window.location.hash = '';
});

test('scrolls to the top on load', () => {
    render(<ScrollToTop />);
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
});

test('leaves the position alone for an anchor link', () => {
    window.location.hash = '#slide';
    render(<ScrollToTop />);
    expect(window.scrollTo).not.toHaveBeenCalled();
});
