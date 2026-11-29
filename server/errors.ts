export class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export const statusOf = (err: unknown): number => {
  const s = (err as { status?: unknown })?.status;
  return typeof s === 'number' ? s : 500;
};
