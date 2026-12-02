// Package response defines the JSON envelopes returned by the API and the
// helpers handlers use to write them.
package response

import (
	"encoding/json"
	"errors"
	"log/slog"
	"net/http"

	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/platform/logger"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/platform/requestid"
)

const contentTypeJSON = "application/json"

// Meta carries pagination details for list endpoints.
type Meta struct {
	Page       int   `json:"page"`
	PageSize   int   `json:"page_size"`
	TotalItems int64 `json:"total_items"`
	TotalPages int   `json:"total_pages"`
}

// NewMeta builds pagination metadata and calculates the page count.
func NewMeta(page, pageSize int, totalItems int64) Meta {
	totalPages := 0
	if pageSize > 0 {
		totalPages = int((totalItems + int64(pageSize) - 1) / int64(pageSize))
	}

	return Meta{
		Page:       page,
		PageSize:   pageSize,
		TotalItems: totalItems,
		TotalPages: totalPages,
	}
}

type successBody struct {
	Data any   `json:"data"`
	Meta *Meta `json:"meta,omitempty"`
}

type errorPayload struct {
	Code      string       `json:"code"`
	Message   string       `json:"message"`
	Details   []FieldError `json:"details,omitempty"`
	RequestID string       `json:"request_id,omitempty"`
}

type errorBody struct {
	Error errorPayload `json:"error"`
}

// JSON writes body as a JSON response with the given status. The body is
// encoded before anything is sent, so an encoding failure produces a clean
// 500 response instead of a half-written one.
func JSON(w http.ResponseWriter, status int, body any) {
	payload, err := json.Marshal(body)
	if err != nil {
		slog.Error("encode response body", "error", err)
		w.Header().Set("Content-Type", contentTypeJSON)
		w.WriteHeader(http.StatusInternalServerError)
		_, _ = w.Write([]byte(`{"error":{"code":"INTERNAL_ERROR","message":"An unexpected error occurred."}}` + "\n"))
		return
	}

	w.Header().Set("Content-Type", contentTypeJSON)
	w.WriteHeader(status)
	_, _ = w.Write(append(payload, '\n'))
}

// OK writes a 200 response with data in the success envelope.
func OK(w http.ResponseWriter, data any) {
	JSON(w, http.StatusOK, successBody{Data: data})
}

// Created writes a 201 response with data in the success envelope.
func Created(w http.ResponseWriter, data any) {
	JSON(w, http.StatusCreated, successBody{Data: data})
}

// Paginated writes a 200 response with a list and its pagination metadata.
// Pass an empty slice, not a nil one, so clients receive [] instead of null.
func Paginated(w http.ResponseWriter, data any, meta Meta) {
	JSON(w, http.StatusOK, successBody{Data: data, Meta: &meta})
}

// NoContent writes a 204 response with no body.
func NoContent(w http.ResponseWriter) {
	w.WriteHeader(http.StatusNoContent)
}

// Error writes err as an error response. APIErrors, directly or wrapped, are
// sent as they are. Anything else is treated as an unexpected failure: the
// client gets a generic 500 and the real error is logged.
func Error(w http.ResponseWriter, r *http.Request, err error) {
	var apiErr *APIError
	if !errors.As(err, &apiErr) {
		apiErr = Internal().WithCause(err)
	}

	if apiErr.Status >= http.StatusInternalServerError {
		logger.FromContext(r.Context()).Error("request failed",
			"code", apiErr.Code,
			"method", r.Method,
			"path", r.URL.Path,
			"error", apiErr,
		)
	}

	JSON(w, apiErr.Status, errorBody{
		Error: errorPayload{
			Code:      apiErr.Code,
			Message:   apiErr.Message,
			Details:   apiErr.Details,
			RequestID: requestid.FromContext(r.Context()),
		},
	})
}
