package organizationconfig

import (
	"context"

	"github.com/google/uuid"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/repositories"
	"gorm.io/gorm"
)

type ServiceCategoryRepository interface {
	Create(context.Context, *ServiceCategory) error
	GetByID(context.Context, uuid.UUID) (*ServiceCategory, error)
	List(context.Context, repositories.Pagination) (repositories.PageResult[ServiceCategory], error)
	Update(context.Context, uuid.UUID, *ServiceCategory) error
}

type serviceCategoryRepository struct {
	db *gorm.DB
}

func NewServiceCategoryRepository(db *gorm.DB) ServiceCategoryRepository {
	return &serviceCategoryRepository{db: db}
}

func (r *serviceCategoryRepository) Create(ctx context.Context, category *ServiceCategory) error {
	tenantID, err := repositories.TenantID(ctx)
	if err != nil {
		return err
	}
	category.TenantID = tenantID
	if category.ID == uuid.Nil {
		category.ID = uuid.New()
	}
	return repositories.Insert(ctx, r.db, category)
}

func (r *serviceCategoryRepository) GetByID(ctx context.Context, id uuid.UUID) (*ServiceCategory, error) {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return nil, err
	}
	var category ServiceCategory
	if err := query.Where("id = ?", id).First(&category).Error; err != nil {
		return nil, repositories.MapError(err)
	}
	return &category, nil
}

func (r *serviceCategoryRepository) List(
	ctx context.Context,
	pagination repositories.Pagination,
) (repositories.PageResult[ServiceCategory], error) {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return repositories.PageResult[ServiceCategory]{}, err
	}
	query, err = repositories.ApplyFilters(query, pagination.Filters, map[string]string{"is_active": "is_active"})
	if err != nil {
		return repositories.PageResult[ServiceCategory]{}, err
	}
	return repositories.FindPage[ServiceCategory](query.Model(&ServiceCategory{}), pagination, map[string]string{
		"created_at": "created_at",
		"name":       "name",
	}, "name")
}

func (r *serviceCategoryRepository) Update(ctx context.Context, id uuid.UUID, category *ServiceCategory) error {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return err
	}
	result := query.Model(&ServiceCategory{}).Where("id = ?", id).
		Select("Name", "Description", "IsActive").Updates(category)
	return repositories.NotFoundIfNoRows(result)
}

type TeamRepository interface {
	Create(context.Context, *Team) error
	GetByID(context.Context, uuid.UUID) (*Team, error)
	List(context.Context, repositories.Pagination) (repositories.PageResult[Team], error)
	Update(context.Context, uuid.UUID, *Team) error
}

type teamRepository struct {
	db *gorm.DB
}

func NewTeamRepository(db *gorm.DB) TeamRepository {
	return &teamRepository{db: db}
}

func (r *teamRepository) Create(ctx context.Context, team *Team) error {
	tenantID, err := repositories.TenantID(ctx)
	if err != nil {
		return err
	}
	team.TenantID = tenantID
	if team.ID == uuid.Nil {
		team.ID = uuid.New()
	}
	return repositories.Insert(ctx, r.db, team)
}

func (r *teamRepository) GetByID(ctx context.Context, id uuid.UUID) (*Team, error) {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return nil, err
	}
	var team Team
	if err := query.Where("id = ?", id).First(&team).Error; err != nil {
		return nil, repositories.MapError(err)
	}
	return &team, nil
}

func (r *teamRepository) List(
	ctx context.Context,
	pagination repositories.Pagination,
) (repositories.PageResult[Team], error) {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return repositories.PageResult[Team]{}, err
	}
	query, err = repositories.ApplyFilters(query, pagination.Filters, map[string]string{"is_active": "is_active"})
	if err != nil {
		return repositories.PageResult[Team]{}, err
	}
	return repositories.FindPage[Team](query.Model(&Team{}), pagination, map[string]string{
		"created_at": "created_at",
		"name":       "name",
	}, "name")
}

func (r *teamRepository) Update(ctx context.Context, id uuid.UUID, team *Team) error {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return err
	}
	result := query.Model(&Team{}).Where("id = ?", id).
		Select("Name", "Description", "IsActive").Updates(team)
	return repositories.NotFoundIfNoRows(result)
}

type WorkingCalendarRepository interface {
	Create(context.Context, *WorkingCalendar) error
	GetByID(context.Context, uuid.UUID) (*WorkingCalendar, error)
	List(context.Context, repositories.Pagination) (repositories.PageResult[WorkingCalendar], error)
	Update(context.Context, uuid.UUID, *WorkingCalendar) error
}

type workingCalendarRepository struct {
	db *gorm.DB
}

func NewWorkingCalendarRepository(db *gorm.DB) WorkingCalendarRepository {
	return &workingCalendarRepository{db: db}
}

func (r *workingCalendarRepository) Create(ctx context.Context, calendar *WorkingCalendar) error {
	tenantID, err := repositories.TenantID(ctx)
	if err != nil {
		return err
	}
	calendar.TenantID = tenantID
	if calendar.ID == uuid.Nil {
		calendar.ID = uuid.New()
	}
	return repositories.Insert(ctx, r.db, calendar)
}

func (r *workingCalendarRepository) GetByID(ctx context.Context, id uuid.UUID) (*WorkingCalendar, error) {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return nil, err
	}
	var calendar WorkingCalendar
	if err := query.Where("id = ?", id).First(&calendar).Error; err != nil {
		return nil, repositories.MapError(err)
	}
	return &calendar, nil
}

func (r *workingCalendarRepository) List(
	ctx context.Context,
	pagination repositories.Pagination,
) (repositories.PageResult[WorkingCalendar], error) {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return repositories.PageResult[WorkingCalendar]{}, err
	}
	query, err = repositories.ApplyFilters(query, pagination.Filters, map[string]string{"is_active": "is_active"})
	if err != nil {
		return repositories.PageResult[WorkingCalendar]{}, err
	}
	return repositories.FindPage[WorkingCalendar](query.Model(&WorkingCalendar{}), pagination, map[string]string{
		"created_at": "created_at",
		"name":       "name",
	}, "name")
}

func (r *workingCalendarRepository) Update(ctx context.Context, id uuid.UUID, calendar *WorkingCalendar) error {
	query, _, err := repositories.TenantQuery(ctx, r.db)
	if err != nil {
		return err
	}
	result := query.Model(&WorkingCalendar{}).Where("id = ?", id).
		Select("Name", "Timezone", "WeeklySchedule", "Holidays", "IsActive").Updates(calendar)
	return repositories.NotFoundIfNoRows(result)
}
