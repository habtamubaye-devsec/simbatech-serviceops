package repositories

import (
	"context"
	"errors"
	"math"
	"testing"

	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/platform/response"
	"gorm.io/gorm"
)

func TestPaginationNormalizeDefaultsAndMaximum(t *testing.T) {
	got, err := (Pagination{PageSize: MaxPageSize + 50}).Normalize()
	if err != nil {
		t.Fatalf("Normalize() error = %v", err)
	}
	if got.Page != 1 || got.PageSize != MaxPageSize {
		t.Fatalf("Normalize() = %+v, want page 1 and max page size %d", got, MaxPageSize)
	}

	got, err = (Pagination{}).Normalize()
	if err != nil {
		t.Fatalf("Normalize() defaults error = %v", err)
	}
	if got.Page != 1 || got.PageSize != DefaultPageSize {
		t.Fatalf("Normalize() defaults = %+v", got)
	}
}

func TestPaginationRejectsInvalidPageValues(t *testing.T) {
	for _, pagination := range []Pagination{
		{Page: -1},
		{PageSize: -1},
		{Page: math.MaxInt, PageSize: MaxPageSize},
	} {
		if _, err := pagination.Normalize(); err == nil {
			t.Errorf("Normalize(%+v) succeeded, want an error", pagination)
		}
	}
}

func TestPaginationRejectsUnallowlistedFiltersAndSorts(t *testing.T) {
	_, err := ApplyFilters(nil, map[string]string{"name; DROP TABLE users": "x"}, map[string]string{"name": "name"})
	assertAPIStatus(t, err, 400)

	_, err = FindPage[struct{}](nil, Pagination{SortBy: "name; DROP TABLE users"}, map[string]string{"name": "name"}, "name")
	assertAPIStatus(t, err, 400)
}

func TestQualifiedColumnNamesAreSplitForJoinedQueries(t *testing.T) {
	column := columnReference("work_orders.status")
	if column.Table != "work_orders" || column.Name != "status" {
		t.Fatalf("qualified column = %+v, want work_orders.status", column)
	}
}

func TestTenantQueryFailsClosedWithoutTrustedContext(t *testing.T) {
	_, _, err := TenantQuery(context.Background(), nil)
	assertAPIStatus(t, err, 401)
}

func TestMapErrorHidesDatabaseDetails(t *testing.T) {
	testCases := []struct {
		name       string
		err        error
		status     int
		wantPublic string
	}{
		{name: "not found", err: gorm.ErrRecordNotFound, status: 404, wantPublic: "The requested resource was not found."},
		{name: "duplicate", err: gorm.ErrDuplicatedKey, status: 409, wantPublic: "A record with the same unique value already exists."},
		{name: "foreign key", err: gorm.ErrForeignKeyViolated, status: 409, wantPublic: "The record is referenced by another resource or has an invalid relationship."},
		{name: "unexpected", err: errors.New("sensitive database detail"), status: 500, wantPublic: "An unexpected error occurred."},
	}

	for _, testCase := range testCases {
		t.Run(testCase.name, func(t *testing.T) {
			err := MapError(testCase.err)
			apiErr := assertAPIStatus(t, err, testCase.status)
			if apiErr.Message != testCase.wantPublic {
				t.Errorf("public message = %q, want %q", apiErr.Message, testCase.wantPublic)
			}
			if testCase.name == "unexpected" && apiErr.Message == testCase.err.Error() {
				t.Error("database detail was exposed in the public message")
			}
		})
	}
}

func TestMapErrorPreservesPlatformErrors(t *testing.T) {
	apiErr := response.Conflict("invalid transition")
	if got := MapError(apiErr); got != apiErr {
		t.Fatalf("MapError(APIError) = %v, want the same error", got)
	}
}

func assertAPIStatus(t *testing.T, err error, status int) *response.APIError {
	t.Helper()
	if err == nil {
		t.Fatal("expected an error")
	}
	var apiErr *response.APIError
	if !errors.As(err, &apiErr) {
		t.Fatalf("error type = %T, want *response.APIError", err)
	}
	if apiErr.Status != status {
		t.Fatalf("API status = %d, want %d", apiErr.Status, status)
	}
	return apiErr
}
