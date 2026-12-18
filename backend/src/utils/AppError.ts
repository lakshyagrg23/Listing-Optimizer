// An error that carries the HTTP status code to send to the client.
// Throw it anywhere; the error middleware turns it into `{ error: message }`.
export class AppError extends Error {
  statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
  }
}
