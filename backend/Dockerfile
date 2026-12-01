
# --------------------------------------------------
# Stage 1: Build the Go application
# --------------------------------------------------
FROM golang:1.25-alpine AS builder

WORKDIR /app

# Install CA certificates for HTTPS connections
RUN apk add --no-cache ca-certificates

# Copy module definitions first for dependency caching
COPY go.mod go.sum* ./

RUN go mod download

# Copy the application source
COPY . .

# Build a static Linux executable
RUN CGO_ENABLED=0 GOOS=linux go build \
    -trimpath \
    -ldflags="-s -w" \
    -o /app/bin/serviceops-api \
    ./cmd/api

# --------------------------------------------------
# Stage 2: Production runtime
# --------------------------------------------------
FROM alpine:3.21

WORKDIR /app

RUN apk add --no-cache ca-certificates \
    && addgroup -S appgroup \
    && adduser -S appuser -G appgroup

COPY --from=builder /app/bin/serviceops-api ./serviceops-api

USER appuser

EXPOSE 8080

CMD ["./serviceops-api"]
