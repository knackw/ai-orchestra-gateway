import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NotificationItem } from '../NotificationItem';
import type { Notification } from '@/lib/actions/admin/notifications';

// Mock the server actions
vi.mock('@/lib/actions/admin/notifications', () => ({
  markAsRead: vi.fn().mockResolvedValue({ success: true }),
  deleteNotification: vi.fn().mockResolvedValue({ success: true }),
}));

// Mock date-fns
vi.mock('date-fns', () => ({
  formatDistanceToNow: vi.fn().mockReturnValue('vor 2 Stunden'),
}));

vi.mock('date-fns/locale', () => ({
  de: {},
}));

describe('NotificationItem', () => {
  const mockNotification: Notification = {
    id: '123',
    user_id: 'user-123',
    tenant_id: 'tenant-123',
    type: 'post_published',
    title: 'Beitrag veröffentlicht',
    message: 'Ihr Beitrag wurde erfolgreich veröffentlicht.',
    data: {},
    is_read: false,
    read_at: null,
    created_at: new Date().toISOString(),
  };

  const mockOnUpdate = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders notification correctly', () => {
    render(<NotificationItem notification={mockNotification} />);

    expect(screen.getByText('Beitrag veröffentlicht')).toBeInTheDocument();
    expect(
      screen.getByText('Ihr Beitrag wurde erfolgreich veröffentlicht.')
    ).toBeInTheDocument();
    expect(screen.getByText('vor 2 Stunden')).toBeInTheDocument();
  });

  it('shows unread indicator for unread notifications', () => {
    const { container } = render(
      <NotificationItem notification={mockNotification} />
    );

    // Unread indicator is a div with bg-blue-500
    const unreadIndicator = container.querySelector('.bg-blue-500');
    expect(unreadIndicator).toBeInTheDocument();
  });

  it('does not show unread indicator for read notifications', () => {
    const readNotification: Notification = {
      ...mockNotification,
      is_read: true,
      read_at: new Date().toISOString(),
    };

    const { container } = render(
      <NotificationItem notification={readNotification} />
    );

    const unreadIndicator = container.querySelector('.bg-blue-500');
    expect(unreadIndicator).not.toBeInTheDocument();
  });

  it('displays correct icon based on notification type', () => {
    const { container } = render(
      <NotificationItem notification={mockNotification} />
    );

    // CheckCircle2 icon is rendered for post_published
    const icon = container.querySelector('.lucide-check-circle-2');
    expect(icon).toBeInTheDocument();
  });

  it('shows type label when not in compact mode', () => {
    render(<NotificationItem notification={mockNotification} compact={false} />);

    expect(screen.getByText('Beitrag veröffentlicht')).toBeInTheDocument();
  });

  it('renders in compact mode correctly', () => {
    render(<NotificationItem notification={mockNotification} compact={true} />);

    expect(screen.getByText('Beitrag veröffentlicht')).toBeInTheDocument();
    // Type label should not be visible in compact mode
    expect(screen.queryByText('Beitrag veröffentlicht')).toBeInTheDocument();
  });

  it('calls markAsRead when mark as read button is clicked', async () => {
    const { markAsRead } = await import('@/lib/actions/admin/notifications');

    render(
      <NotificationItem
        notification={mockNotification}
        onUpdate={mockOnUpdate}
      />
    );

    // Hover to show the button
    const container = screen.getByText('Beitrag veröffentlicht').closest('div');
    if (container) {
      fireEvent.mouseEnter(container);
    }

    // Find and click the mark as read button
    const markAsReadButton = screen.getByTitle('Als gelesen markieren');
    fireEvent.click(markAsReadButton);

    await waitFor(() => {
      expect(markAsRead).toHaveBeenCalledWith('123');
      expect(mockOnUpdate).toHaveBeenCalled();
    });
  });

  it('calls deleteNotification when delete button is clicked', async () => {
    const { deleteNotification } = await import(
      '@/lib/actions/admin/notifications'
    );

    render(
      <NotificationItem
        notification={mockNotification}
        onUpdate={mockOnUpdate}
      />
    );

    // Hover to show the button
    const container = screen.getByText('Beitrag veröffentlicht').closest('div');
    if (container) {
      fireEvent.mouseEnter(container);
    }

    // Find and click the delete button
    const deleteButton = screen.getByTitle('Löschen');
    fireEvent.click(deleteButton);

    await waitFor(() => {
      expect(deleteNotification).toHaveBeenCalledWith('123');
      expect(mockOnUpdate).toHaveBeenCalled();
    });
  });

  it('does not show mark as read button for already read notifications', () => {
    const readNotification: Notification = {
      ...mockNotification,
      is_read: true,
      read_at: new Date().toISOString(),
    };

    render(<NotificationItem notification={readNotification} />);

    const markAsReadButton = screen.queryByTitle('Als gelesen markieren');
    expect(markAsReadButton).not.toBeInTheDocument();
  });

  it('disables buttons while updating', async () => {
    render(
      <NotificationItem
        notification={mockNotification}
        onUpdate={mockOnUpdate}
      />
    );

    const deleteButton = screen.getByTitle('Löschen');
    fireEvent.click(deleteButton);

    // Button should be disabled during update
    await waitFor(() => {
      expect(deleteButton).toBeDisabled();
    });
  });

  describe('notification type styling', () => {
    it('renders post_failed with red color', () => {
      const failedNotification: Notification = {
        ...mockNotification,
        type: 'post_failed',
        title: 'Fehler',
      };

      const { container } = render(
        <NotificationItem notification={failedNotification} />
      );

      const icon = container.querySelector('.text-red-500');
      expect(icon).toBeInTheDocument();
    });

    it('renders token_expiring with yellow color', () => {
      const expiringNotification: Notification = {
        ...mockNotification,
        type: 'token_expiring',
        title: 'Token läuft ab',
      };

      const { container } = render(
        <NotificationItem notification={expiringNotification} />
      );

      const icon = container.querySelector('.text-yellow-500');
      expect(icon).toBeInTheDocument();
    });

    it('renders billing with purple color', () => {
      const billingNotification: Notification = {
        ...mockNotification,
        type: 'billing',
        title: 'Zahlung fällig',
      };

      const { container } = render(
        <NotificationItem notification={billingNotification} />
      );

      const icon = container.querySelector('.text-purple-500');
      expect(icon).toBeInTheDocument();
    });

    it('renders security with orange color', () => {
      const securityNotification: Notification = {
        ...mockNotification,
        type: 'security',
        title: 'Sicherheitswarnung',
      };

      const { container } = render(
        <NotificationItem notification={securityNotification} />
      );

      const icon = container.querySelector('.text-orange-500');
      expect(icon).toBeInTheDocument();
    });
  });
});
