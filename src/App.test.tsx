import { render, screen } from '@testing-library/react';
import { beforeEach, expect, test, vi } from 'vitest';
import App from './App';

beforeEach(() => {
    window.scrollTo = vi.fn();
});

test('renders the six slides in order', () => {
    const { container } = render(<App />);
    const slides = container.querySelectorAll('.scroll-container');

    const openings = [
        'SCROLL DOWN',
        'In the Kruger National Park...',
        'Some rumps...',
        'Some are even...',
        'You may even think...',
        'But please don’t...',
    ];
    expect(slides).toHaveLength(openings.length);
    openings.forEach((text, i) => expect(slides[i]).toHaveTextContent(text));
});

test('shows every rump image', () => {
    render(<App />);
    expect(screen.getAllByRole('img', { hidden: true })).toHaveLength(5);
});

test('links to the SANParks fundraiser', () => {
    render(<App />);
    const link = screen.getByText(/follow this link/);
    expect(link).toHaveAttribute(
        'href',
        'https://www.sanparks.org/fundraising/payment.php?p_frid=57159',
    );
});
