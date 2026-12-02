import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Dashboard from './Dashboard';
import FinanceDashboard from './FinanceDashboard';
import useFinanceStore from '../store/useFinanceStore';
import useSettingsStore from '../store/useSettingsStore';
import useUIStore from '../store/useUIStore';
import useBookStore from '../store/useBookStore';
import useHabitStore from '../store/useHabitStore';
import useAppStore from '../store/useAppStore';
import { mockFetch, jsonResponse } from '../test/fetchMock';

// Mock Recharts ResponsiveContainer for jsdom
vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }) => <div>{children}</div>,
  PieChart: ({ children }) => <div>{children}</div>,
  Pie: ({ children }) => <div>{children}</div>,
  Cell: () => null,
  Tooltip: () => null
}));

describe('Spending amount Arabic numeral conversion', () => {
  const addTransactionMock = vi.fn();
  const fetchFinanceDataMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    addTransactionMock.mockResolvedValue(true);
    fetchFinanceDataMock.mockResolvedValue(undefined);

    const todayStr = new Date().toISOString().split('T')[0];
    mockFetch({
      [`GET /api/goals/${todayStr}`]: jsonResponse({ goal: '' })
    });

    useUIStore.setState({ isOffline: false, toasts: [] });
    useSettingsStore.setState({
      features: {
        finance: true,
        todayGoal: false,
        habits: false,
        apps: false,
        books: false,
        thoughts: false,
        tasks: false
      }
    });
    useBookStore.setState({ currentRead: null, fetchCurrentRead: vi.fn() });
    useHabitStore.setState({ habits: [], fetchHabits: vi.fn(), toggleHabitLog: vi.fn() });
    useAppStore.setState({ apps: [], fetchApps: vi.fn() });
    useFinanceStore.setState({
      currencies: [{ id: 'c1', code: 'USD', name: 'US Dollar', symbol: '$', isDefault: true }],
      categories: [{ id: 'cat-1', name: 'Food', colorHex: '#22c55e', monthlyBudget: 500 }],
      transactions: [],
      budgetSummary: { categories: [], monthlyBudget: 1000, totalSpent: 0 },
      isLoaded: true,
      currentMonth: new Date().getMonth() + 1,
      currentYear: new Date().getFullYear(),
      addTransaction: addTransactionMock,
      fetchFinanceData: fetchFinanceDataMock,
      setDate: vi.fn()
    });
  });

  it('converts Arabic numerals ٠١٢٣٤٥٦٧٨٩ to 0123456789 in Recent Spending Quick Log modal', async () => {
    render(
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /Quick Log/i }));

    const amountInput = screen.getByPlaceholderText('0.00');
    fireEvent.change(amountInput, { target: { value: '٠١٢٣٤٥٦٧٨٩' } });
    expect(amountInput).toHaveValue('0123456789');

    fireEvent.change(amountInput, { target: { value: '١٢٥٫٥٠abc' } });
    expect(amountInput).toHaveValue('125.50');

    // Select a category via CategorySelector
    const categoryInput = screen.getByPlaceholderText('Type to search...');
    fireEvent.focus(categoryInput);
    fireEvent.click(screen.getByText('Food'));

    fireEvent.click(screen.getByRole('button', { name: 'Log Expense' }));

    await waitFor(() => {
      expect(addTransactionMock).toHaveBeenCalledWith(125.5, 'cat-1', '');
    });
  });

  it('converts Arabic numerals ٠١٢٣٤٥٦٧٨٩ to 0123456789 in Spending & Budget Quick Log form', async () => {
    render(
      <MemoryRouter initialEntries={['/finance']}>
        <FinanceDashboard />
      </MemoryRouter>
    );

    const amountInput = screen.getByPlaceholderText('Amount');
    fireEvent.change(amountInput, { target: { value: '٠١٢٣٤٥٦٧٨٩' } });
    expect(amountInput).toHaveValue('0123456789');

    fireEvent.change(amountInput, { target: { value: '٤٥.٧٥xyz' } });
    expect(amountInput).toHaveValue('45.75');

    // Select category in Quick Log form
    const categoryInput = screen.getByPlaceholderText('Select Category...');
    fireEvent.focus(categoryInput);
    fireEvent.click(screen.getByText('Food'));

    fireEvent.click(screen.getByRole('button', { name: 'Log Expense' }));

    await waitFor(() => {
      expect(addTransactionMock).toHaveBeenCalledWith(45.75, 'cat-1', '', 'Expense', expect.any(String));
    });
  });
});
