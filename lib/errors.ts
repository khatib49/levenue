/** An error the API shows to the caller, with its HTTP status. */
export class AppError extends Error {
  constructor(
    message: string,
    public status: number = 400,
  ) {
    super(message);
  }
}
