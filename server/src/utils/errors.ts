export class AppError extends Error {
  constructor(
    message: string,
    public statusCode = 500,
    public code = "INTERNAL_ERROR",
    public details?: unknown
  ) {
    super(message);
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class ValidationError extends AppError {
  constructor(message = "Validation failed", details?: unknown) {
    super(message, 400, "VALIDATION_ERROR", details);
  }
}

export class NotFoundError extends AppError {
  constructor(message = "Resource not found") {
    super(message, 404, "NOT_FOUND");
  }
}

export class DependencyMissingError extends AppError {
  constructor(message = "Required dependency is not available", details?: unknown) {
    super(message, 503, "CONVERSION_DEPENDENCY_MISSING", details);
  }
}

export class PythonDependencyError extends AppError {
  constructor(message = "Python dependency is not available", details?: unknown) {
    super(message, 503, "PYTHON_DEPENDENCY_MISSING", details);
  }
}
