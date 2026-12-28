export class RideSlices {
  private spent = 0;

  preview(elapsed: number) {
    const delta = Math.min(elapsed, 100) - this.spent;
    if (delta < 12) return 0;
    this.spent += delta;
    return delta / 1000;
  }

  finish(elapsed: number, limit = 100) {
    const remaining = Math.max(0, Math.min(elapsed, limit) - this.spent);
    this.spent = 0;
    return remaining / 1000;
  }
}
