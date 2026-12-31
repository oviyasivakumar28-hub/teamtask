// middleware/errorHandler.js
function notFound(req, res) {
  res.status(404).json({ error: `No route for ${req.method} ${req.path}` });
}

function errorHandler(err, req, res, next) {
  let status = err.status ?? 500;
  let message = err.message;
  if (err.name === "ValidationError") {
    status = 400;
    message = Object.values(err.errors)
      .map((e) => (e.name === "CastError" ? `Invalid ${e.path}` : e.message))
      .join(", ");
  } else if (err.name === "CastError") {
    status = 400;
    message = `Invalid ${err.path}`;
  } else if (err.code === 11000) {
    status = 409;
    message = "This email is already registered";
  } else if (err.type === "entity.parse.failed") {
    message = "The JSON is broken";
  } else if (status >= 500) {
    console.error(err);               // full details in our log
    message = "Something went wrong"; // nothing secret for the visitor
  }
  res.status(status).json({ error: message });
}

module.exports = { notFound, errorHandler };