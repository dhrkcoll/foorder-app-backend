class ApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ApiError";
  }
  static BadRequest(message: string) {
    const err = new ApiError(message);
    err.name = "BadRequest";
    return err;
  }
  static NotFound(message: string) {
    const err = new ApiError(message);
    err.name = "NotFound";
    return err;
  }
  static InternalServerError(message: string) {
    const err = new ApiError(message);
    err.name = "InternalServerError";
    return err;
  }
  static PaymentError(message: string) {
    const err = new ApiError(message);
    err.name = "PaymentError";
    return err;
  }
}
