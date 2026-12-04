package repositories

import (
	"fmt"
	"math"
	"strings"

	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/platform/response"
	"gorm.io/gorm"
	"gorm.io/gorm/clause"
)

const (
	DefaultPageSize = 20
	MaxPageSize     = 100
)

type Pagination struct {
	Page     int
	PageSize int
	SortBy   string
	SortDesc bool
	Filters  map[string]string
}

type PageResult[T any] struct {
	Items    []T   `json:"items"`
	Total    int64 `json:"total"`
	Page     int   `json:"page"`
	PageSize int   `json:"page_size"`
}

func (p Pagination) Normalize() (Pagination, error) {
	if p.Page < 0 || p.PageSize < 0 {
		return Pagination{}, response.BadRequest("Page and page size must not be negative.")
	}
	if p.Page == 0 {
		p.Page = 1
	}
	if p.PageSize == 0 {
		p.PageSize = DefaultPageSize
	}
	if p.PageSize > MaxPageSize {
		p.PageSize = MaxPageSize
	}
	if p.Page-1 > math.MaxInt/p.PageSize {
		return Pagination{}, response.BadRequest("The requested page is too large.")
	}
	return p, nil
}

func ApplyFilters(query *gorm.DB, filters map[string]string, allowed map[string]string) (*gorm.DB, error) {
	for key, value := range filters {
		column, ok := allowed[key]
		if !ok {
			return nil, response.BadRequest(fmt.Sprintf("Filtering by %q is not supported.", key))
		}
		query = query.Where(clause.Eq{Column: columnReference(column), Value: value})
	}
	return query, nil
}

func FindPage[T any](
	query *gorm.DB,
	pagination Pagination,
	allowedSort map[string]string,
	defaultSort string,
) (PageResult[T], error) {
	pagination, err := pagination.Normalize()
	if err != nil {
		return PageResult[T]{}, err
	}

	sortKey := pagination.SortBy
	if sortKey == "" {
		sortKey = defaultSort
	}
	column, ok := allowedSort[sortKey]
	if !ok {
		return PageResult[T]{}, response.BadRequest("The requested sort field is not supported.")
	}

	var result PageResult[T]
	if err := query.Session(&gorm.Session{}).Count(&result.Total).Error; err != nil {
		return PageResult[T]{}, MapError(err)
	}

	order := clause.OrderByColumn{Column: columnReference(column), Desc: pagination.SortDesc}
	var items []T
	err = query.Session(&gorm.Session{}).
		Order(order).
		Offset((pagination.Page - 1) * pagination.PageSize).
		Limit(pagination.PageSize).
		Find(&items).Error
	if err != nil {
		return PageResult[T]{}, MapError(err)
	}

	result.Items = items
	result.Page = pagination.Page
	result.PageSize = pagination.PageSize
	return result, nil
}

func columnReference(name string) clause.Column {
	table, column, qualified := strings.Cut(name, ".")
	if qualified {
		return clause.Column{Table: table, Name: column}
	}
	return clause.Column{Name: name}
}
