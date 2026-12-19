import { describe, expect, it } from '@jest/globals';
import { queryKeys } from '@/lib/query-keys';

describe('queryKeys', () => {
  it('membuat key rilis aplikasi dan mata uang', () => {
    expect(queryKeys.appRelease.latest).toEqual(['app-release', 'latest']);
    expect(queryKeys.currencies.list).toEqual(['currencies', 'list']);
  });

  it('membuat key kategori & periode', () => {
    expect(queryKeys.categories.all).toEqual(['categories']);
    expect(queryKeys.categories.list('user-1')).toEqual(['categories', 'list', 'user-1']);
    expect(queryKeys.periods.all).toEqual(['periods']);
    expect(queryKeys.periods.list(null)).toEqual(['periods', 'list', null]);
  });

  it('membuat key transaksi dengan default filter', () => {
    expect(queryKeys.transactions.list({})).toEqual([
      'transactions',
      'list',
      null,
      null,
      null,
      '',
      false,
    ]);
  });

  it('memakai nilai filter dan trim search', () => {
    expect(
      queryKeys.transactions.list({
        periodId: 'p1',
        categoryId: 'c1',
        type: 'income',
        search: '  kopi  ',
        ascending: true,
      }),
    ).toEqual(['transactions', 'list', 'p1', 'c1', 'income', 'kopi', true]);
    expect(queryKeys.transactions.infinite({ periodId: 'p1', ascending: true })).toEqual([
      'transactions',
      'infinite',
      'p1',
      null,
      null,
      '',
      true,
    ]);
    expect(queryKeys.transactions.detail('t1')).toEqual(['transactions', 'detail', 't1']);
  });
});
