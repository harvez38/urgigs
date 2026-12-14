import { feeLabel, payFor, shiftPay } from "./shiftPay";

describe("payFor", () => {
  it("charges 15% on a normal shift", () => {
    const p = payFor(6, 18);
    expect(p.gross).toBe(108);
    expect(p.fee).toBe(16.2);
    expect(p.employerTotal).toBe(124.2);
    expect(p.workerPayout).toBe(108);
  });

  it("applies the $3 minimum on small shifts", () => {
    const p = payFor(1, 10);
    expect(p.fee).toBe(3);
    expect(p.employerTotal).toBe(13);
  });

  it("waives the fee on a free shift", () => {
    const p = payFor(1, 10, { feeWaived: true });
    expect(p.fee).toBe(0);
    expect(p.employerTotal).toBe(10);
  });

  it("keeps old shifts at 10% with no minimum", () => {
    const p = payFor(1, 10, { feeRate: 0.1, feeMin: 0 });
    expect(p.fee).toBe(1);
  });

  it("skips the minimum for top-up charges", () => {
    const p = payFor(0.25, 10, { noMinimum: true });
    expect(p.fee).toBe(0.38);
  });

  it("shiftPay uses the shift's stored terms", () => {
    const start = new Date("2026-10-28T10:00:00Z");
    const end = new Date("2026-10-28T11:00:00Z");
    expect(shiftPay({ hourlyRate: 10, startTime: start, endTime: end, feeRate: 0.1, feeMin: 0 }).fee).toBe(1);
    expect(shiftPay({ hourlyRate: 10, startTime: start, endTime: end, feeRate: 0.15, feeMin: 3 }).fee).toBe(3);
  });

  it("formats the fee label", () => {
    expect(feeLabel()).toBe("15% (min $3)");
    expect(feeLabel(0.1, 0)).toBe("10%");
  });
});
