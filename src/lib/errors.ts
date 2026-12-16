/** Business-rule error: ligtas ipakita ang message sa MCP client. */
export class ServiceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ServiceError";
  }
}