/** Business-rule error: ligtas ipakita ang message sa MCP client. */
export class ServiceError extends Error {
    constructor(message) {
        super(message);
        this.name = "ServiceError";
    }
}
