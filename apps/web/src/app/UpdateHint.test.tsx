import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { messages } from './messages';
import { UpdateHint } from './UpdateHint';

describe('UpdateHint', () => {
  it('shows nothing while no new version waits', () => {
    render(<UpdateHint ready={false} onReload={vi.fn()} onDismiss={vi.fn()} />);
    expect(screen.queryByText(messages.update.text)).toBeNull();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('says a new version is ready and reloads only on the tap', async () => {
    const onReload = vi.fn();
    render(<UpdateHint ready onReload={onReload} onDismiss={vi.fn()} />);
    expect(screen.getByRole('status').textContent).toContain('Eine neue Version ist bereit.');
    expect(onReload).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Neu laden' }));
    expect(onReload).toHaveBeenCalledTimes(1);
  });

  it('lets the person say «Später»', async () => {
    const onDismiss = vi.fn();
    render(<UpdateHint ready onReload={vi.fn()} onDismiss={onDismiss} />);
    await userEvent.click(screen.getByRole('button', { name: 'Später' }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });
});
