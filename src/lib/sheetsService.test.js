import { findOrCreateLedger, logAction } from './sheetsService';

global.fetch = jest.fn();

jest.mock('./authService', () => ({
  getOAuthToken: jest.fn(() => 'mock-token')
}));

describe('sheetsService', () => {
  beforeEach(() => {
    fetch.mockClear();
  });

  it('findOrCreateLedger finds existing ledger', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ files: [{ id: 'sheet-id-123' }] })
    });

    const id = await findOrCreateLedger();
    expect(id).toBe('sheet-id-123');
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('logAction sends correct payload', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({})
    });

    await logAction('sheet-id-123', 'Commute', 'Transport');
    expect(fetch).toHaveBeenCalledTimes(1);
    const fetchArgs = fetch.mock.calls[0];
    expect(fetchArgs[0]).toContain('sheet-id-123');
    expect(fetchArgs[1].method).toBe('POST');
  });
});
