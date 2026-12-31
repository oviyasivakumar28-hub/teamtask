// utils/AppError.js: an error that knows its HTTP status
class AppError extends Error {
constructor(status, message) {
super(message);
this.status = status;
}
}
module.exports = AppError;