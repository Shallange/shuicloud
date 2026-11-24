export const errorHandler = () => ({
  onError: async (request) => {
    const { error } = request;

    let statusCode = error.statusCode || 500;

    if (statusCode === 415 || statusCode === 422) {
      statusCode = 400;
    }

    if (statusCode === 500) {
      console.error(error);
    }

    const message =
      statusCode === 500 ? "Internal server error" : error.message;

    request.response = {
      statusCode,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ error: message }),
    };
  },
});