package repositories_test

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"testing"
	"time"

	"github.com/google/uuid"
	dbtransactions "github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/database"
	dbtests "github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/database/tests"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/assets"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/attachments"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/audit"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/customers"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/field_execution"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/locations"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/notifications"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/service_reports"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/service_requests"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/skills"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/technicians"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/tenant"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/users"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/work_orders"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/platform/response"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/platform/tenancy"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/repositories"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

func TestPostgresRepositoriesAndTenantIsolation(t *testing.T) {
	dsn := os.Getenv("TEST_DATABASE_URL")
	if dsn == "" {
		t.Skip("set TEST_DATABASE_URL to a migrated, disposable PostgreSQL test database")
	}
	if err := dbtests.ValidateTestDatabaseURL(dsn); err != nil {
		t.Fatalf("unsafe test database configuration: %v", err)
	}
	if err := dbtests.ApplyMigrations(dsn); err != nil {
		t.Fatalf("apply migrations to the test database: %v", err)
	}

	db, err := gorm.Open(postgres.Open(dsn), &gorm.Config{TranslateError: true})
	if err != nil {
		t.Fatalf("open PostgreSQL test database: %v", err)
	}
	sqlDB, err := db.DB()
	if err != nil {
		t.Fatalf("get SQL database: %v", err)
	}
	t.Cleanup(func() {
		if err := sqlDB.Close(); err != nil {
			t.Errorf("close PostgreSQL test database: %v", err)
		}
	})
	if err := sqlDB.PingContext(context.Background()); err != nil {
		t.Fatalf("ping PostgreSQL test database: %v", err)
	}
	testTransactionHelper(t, db)
	testWorkOrderTransactions(t, db)

	tx := db.Begin()
	if tx.Error != nil {
		t.Fatalf("begin test transaction: %v", tx.Error)
	}
	t.Cleanup(func() {
		if err := tx.Rollback().Error; err != nil && err != gorm.ErrInvalidTransaction {
			t.Errorf("rollback test transaction: %v", err)
		}
	})

	tenantA := createTenant(t, tx)
	tenantB := createTenant(t, tx)
	ctxA := tenancy.WithTenantID(context.Background(), tenantA.ID)
	ctxB := tenancy.WithTenantID(context.Background(), tenantB.ID)
	page := repositories.Pagination{PageSize: 10}

	customerRepo := customers.NewRepository(tx)
	customerA := &customers.Customer{
		TenantID:       tenantB.ID,
		CustomerNumber: uniqueCode("CUS"),
		CustomerType:   customers.CustomerTypeBusiness,
		Name:           "Tenant A customer",
		Status:         "active",
	}
	if err := customerRepo.Create(ctxA, customerA); err != nil {
		t.Fatalf("create customer: %v", err)
	}
	if customerA.Email != nil || customerA.Phone != nil {
		t.Fatal("omitted nullable customer fields were not nil")
	}
	if customerA.TenantID != tenantA.ID {
		t.Fatalf("create trusted tenant ID = %s, want %s", customerA.TenantID, tenantA.ID)
	}
	duplicateCustomer := &customers.Customer{
		CustomerNumber: customerA.CustomerNumber,
		CustomerType:   customers.CustomerTypeBusiness,
		Name:           "Duplicate customer number",
		Status:         "active",
	}
	err = dbtransactions.WithTransaction(ctxA, tx, func(txDB *gorm.DB) error {
		return customers.NewRepository(txDB).Create(ctxA, duplicateCustomer)
	})
	if apiStatus(err) != 409 {
		t.Fatalf("duplicate customer number status = %d, want 409", apiStatus(err))
	}
	loadedCustomerA, err := customerRepo.GetByID(ctxA, customerA.ID)
	if err != nil {
		t.Fatalf("get customer: %v", err)
	}
	if loadedCustomerA.Email != nil || loadedCustomerA.Phone != nil {
		t.Fatal("nullable customer columns did not round-trip as nil")
	}
	customerA.Name = "Tenant A customer updated"
	if err := customerRepo.Update(ctxA, customerA.ID, customerA); err != nil {
		t.Fatalf("update customer: %v", err)
	}
	customerPage, err := customerRepo.List(ctxA, page)
	if err != nil {
		t.Fatalf("list customers: %v", err)
	}
	if customerPage.Total != 1 || len(customerPage.Items) != 1 {
		t.Fatalf("tenant A customer list = total %d, items %d; want one", customerPage.Total, len(customerPage.Items))
	}
	customerB := &customers.Customer{
		CustomerNumber: uniqueCode("CUS"),
		CustomerType:   customers.CustomerTypeBusiness,
		Name:           "Tenant B customer",
		Status:         "active",
	}
	if err := customerRepo.Create(ctxB, customerB); err != nil {
		t.Fatalf("create tenant B customer: %v", err)
	}
	if _, err := customerRepo.GetByID(ctxA, customerB.ID); apiStatus(err) != 404 {
		t.Fatalf("tenant A get tenant B customer status = %d, want 404", apiStatus(err))
	}
	if err := customerRepo.Update(ctxA, customerB.ID, &customers.Customer{Name: "Cross-tenant update"}); apiStatus(err) != 404 {
		t.Fatalf("tenant A update tenant B customer status = %d, want 404", apiStatus(err))
	}
	tenantBCustomer, err := customerRepo.GetByID(ctxB, customerB.ID)
	if err != nil || tenantBCustomer.Name != "Tenant B customer" {
		t.Fatalf("tenant B customer after tenant A update = %v, error %v", tenantBCustomer, err)
	}
	tenantACustomers, err := customerRepo.List(ctxA, page)
	if err != nil || tenantACustomers.Total != 1 {
		t.Fatalf("tenant A list after tenant B insert = %d, error %v; want one", tenantACustomers.Total, err)
	}
	tenantBCustomers, err := customerRepo.List(ctxB, page)
	if err != nil || tenantBCustomers.Total != 1 {
		t.Fatalf("tenant B customer list = %d, error %v; want one", tenantBCustomers.Total, err)
	}
	customerLocationService := locations.NewService(tx)
	bundledCustomer := &customers.Customer{
		CustomerNumber: uniqueCode("BUNDLE"),
		CustomerType:   customers.CustomerTypeBusiness,
		Name:           "Atomic customer and location",
		Status:         "active",
	}
	bundledLocation := &locations.CustomerLocation{Name: "Bundled location", Address: "2 Test Street"}
	if err := customerLocationService.CreateCustomerWithLocation(ctxA, bundledCustomer, bundledLocation); err != nil {
		t.Fatalf("create customer and location atomically: %v", err)
	}
	if _, err := customerRepo.GetByID(ctxA, bundledCustomer.ID); err != nil {
		t.Fatalf("get atomically created customer: %v", err)
	}
	if _, err := locations.NewRepository(tx).GetByID(ctxA, bundledLocation.ID); err != nil {
		t.Fatalf("get atomically created location: %v", err)
	}
	sortedCustomers, err := customerRepo.List(ctxA, repositories.Pagination{
		PageSize: 1,
		SortBy:   "name",
		SortDesc: true,
		Filters:  map[string]string{"status": "active"},
	})
	if err != nil || sortedCustomers.Total != 2 || len(sortedCustomers.Items) != 1 {
		t.Fatalf("filtered customer page = total %d, items %d, error %v; want two total and one item", sortedCustomers.Total, len(sortedCustomers.Items), err)
	}
	if sortedCustomers.Items[0].Name != "Tenant A customer updated" {
		t.Fatalf("first sorted customer = %q, want Tenant A customer updated", sortedCustomers.Items[0].Name)
	}
	nextCustomerPage, err := customerRepo.List(ctxA, repositories.Pagination{
		Page:     2,
		PageSize: 1,
		SortBy:   "name",
		SortDesc: true,
		Filters:  map[string]string{"status": "active"},
	})
	if err != nil || len(nextCustomerPage.Items) != 1 || nextCustomerPage.Items[0].Name != "Atomic customer and location" {
		t.Fatalf("second sorted customer page = %v, error %v", nextCustomerPage.Items, err)
	}
	failedCustomer := &customers.Customer{
		CustomerNumber: uniqueCode("FAIL"),
		CustomerType:   customers.CustomerTypeBusiness,
		Name:           "Should roll back",
		Status:         "active",
	}
	invalidLatitude := 100.0
	failedLocation := &locations.CustomerLocation{
		Name:     "Invalid location",
		Address:  "3 Test Street",
		Latitude: &invalidLatitude,
	}
	if err := customerLocationService.CreateCustomerWithLocation(ctxA, failedCustomer, failedLocation); err == nil {
		t.Fatal("customer/location operation succeeded with an invalid location")
	}
	if _, err := customerRepo.GetByID(ctxA, failedCustomer.ID); apiStatus(err) != 404 {
		t.Fatalf("customer after location failure status = %d, want 404", apiStatus(err))
	}
	if _, err := customerRepo.GetByID(ctxB, customerA.ID); apiStatus(err) != 404 {
		t.Fatalf("tenant B GetByID status = %d, want 404", apiStatus(err))
	}
	if err := customerRepo.Update(ctxB, customerA.ID, &customers.Customer{Name: "Cross-tenant update"}); apiStatus(err) != 404 {
		t.Fatalf("tenant B Update status = %d, want 404", apiStatus(err))
	}
	if err := customerRepo.Delete(ctxB, customerA.ID); apiStatus(err) != 404 {
		t.Fatalf("tenant B Delete status = %d, want 404", apiStatus(err))
	}
	reloadedCustomer, err := customerRepo.GetByID(ctxA, customerA.ID)
	if err != nil {
		t.Fatalf("reload customer after cross-tenant update: %v", err)
	}
	if reloadedCustomer.Name != "Tenant A customer updated" {
		t.Fatalf("cross-tenant update changed customer name to %q", reloadedCustomer.Name)
	}

	deletableCustomer := &customers.Customer{
		CustomerNumber: uniqueCode("DEL"),
		CustomerType:   customers.CustomerTypeIndividual,
		Name:           "Delete candidate",
		Status:         "active",
	}
	if err := customerRepo.Create(ctxA, deletableCustomer); err != nil {
		t.Fatalf("create deletable customer: %v", err)
	}
	if err := customerRepo.Delete(ctxA, deletableCustomer.ID); err != nil {
		t.Fatalf("delete customer: %v", err)
	}
	if _, err := customerRepo.GetByID(ctxA, deletableCustomer.ID); apiStatus(err) != 404 {
		t.Fatalf("get deleted customer status = %d, want 404", apiStatus(err))
	}

	locationRepo := locations.NewRepository(tx)
	location := &locations.CustomerLocation{
		CustomerID: customerA.ID,
		Name:       "Main site",
		Address:    "1 Test Street",
	}
	if err := locationRepo.Create(ctxA, location); err != nil {
		t.Fatalf("create customer location: %v", err)
	}
	locationPage, err := locationRepo.ListByCustomer(ctxA, customerA.ID, page)
	if err != nil || len(locationPage.Items) != 1 {
		t.Fatalf("list customer locations = %d, error %v; want one location", len(locationPage.Items), err)
	}

	assetRepo := assets.NewRepository(tx)
	expectedAssetTime := time.Date(2024, time.January, 2, 3, 4, 5, 123456000, time.UTC)
	asset := &assets.Asset{
		CustomerID:  customerA.ID,
		LocationID:  &location.ID,
		AssetNumber: uniqueCode("AST"),
		Name:        "Test asset",
		Status:      "active",
		CreatedAt:   expectedAssetTime,
		UpdatedAt:   expectedAssetTime,
	}
	if err := assetRepo.Create(ctxA, asset); err != nil {
		t.Fatalf("create asset: %v", err)
	}
	loadedAsset, err := assetRepo.GetByID(ctxA, asset.ID)
	if err != nil {
		t.Fatalf("get asset: %v", err)
	}
	if !loadedAsset.CreatedAt.Equal(expectedAssetTime) || !loadedAsset.UpdatedAt.Equal(expectedAssetTime) {
		t.Fatalf("asset timestamps = %s/%s, want %s/%s", loadedAsset.CreatedAt, loadedAsset.UpdatedAt, expectedAssetTime, expectedAssetTime)
	}
	assetB := &assets.Asset{
		CustomerID:  customerB.ID,
		AssetNumber: uniqueCode("AST-B"),
		Name:        "Tenant B asset",
		Status:      "active",
	}
	if err := assetRepo.Create(ctxB, assetB); err != nil {
		t.Fatalf("create tenant B asset: %v", err)
	}
	if _, err := assetRepo.GetByID(ctxA, assetB.ID); apiStatus(err) != 404 {
		t.Fatalf("tenant A get tenant B asset status = %d, want 404", apiStatus(err))
	}
	if err := assetRepo.Update(ctxA, assetB.ID, &assets.Asset{Name: "Cross-tenant update"}); apiStatus(err) != 404 {
		t.Fatalf("tenant A update tenant B asset status = %d, want 404", apiStatus(err))
	}
	tenantBAsset, err := assetRepo.GetByID(ctxB, assetB.ID)
	if err != nil || tenantBAsset.Name != "Tenant B asset" {
		t.Fatalf("tenant B asset after tenant A update = %v, error %v", tenantBAsset, err)
	}
	err = dbtransactions.WithTransaction(ctxA, tx, func(txDB *gorm.DB) error {
		return assets.NewRepository(txDB).Create(ctxA, &assets.Asset{
			CustomerID:  customerB.ID,
			AssetNumber: uniqueCode("CROSS"),
			Name:        "Cross-tenant reference",
			Status:      "active",
		})
	})
	if apiStatus(err) != 409 {
		t.Fatalf("cross-tenant asset relationship status = %d, want 409", apiStatus(err))
	}
	requestRepo := service_requests.NewRepository(tx)
	serviceRequest := &service_requests.ServiceRequest{
		RequestNumber: uniqueCode("REQ"),
		CustomerID:    customerA.ID,
		LocationID:    &location.ID,
		AssetID:       &asset.ID,
		Subject:       "Repository test request",
		Description:   "Service request test",
		Priority:      "normal",
		Status:        "open",
	}
	if err := requestRepo.Create(ctxA, serviceRequest); err != nil {
		t.Fatalf("create service request: %v", err)
	}
	if _, err := requestRepo.GetByID(ctxA, serviceRequest.ID); err != nil {
		t.Fatalf("get service request: %v", err)
	}
	customerRequests, err := requestRepo.ListByCustomer(ctxA, customerA.ID, page)
	if err != nil || len(customerRequests.Items) != 1 {
		t.Fatalf("list service requests by customer = %d, error %v; want one", len(customerRequests.Items), err)
	}
	serviceRequestB := &service_requests.ServiceRequest{
		RequestNumber: uniqueCode("REQ-B"),
		CustomerID:    customerB.ID,
		Subject:       "Tenant B request",
		Description:   "Tenant B service request test",
		Priority:      "normal",
		Status:        "open",
	}
	if err := requestRepo.Create(ctxB, serviceRequestB); err != nil {
		t.Fatalf("create tenant B service request: %v", err)
	}

	userRepo := users.NewRepository(tx)
	user := &users.User{
		FullName:     "Repository Test User",
		Email:        uniqueCode("user") + "@example.test",
		PasswordHash: "test-hash",
		Status:       users.StatusActive,
	}
	if err := userRepo.Create(ctxA, user); err != nil {
		t.Fatalf("create user: %v", err)
	}
	if _, err := userRepo.GetByEmail(ctxA, user.Email); err != nil {
		t.Fatalf("get user by email: %v", err)
	}

	certifications := json.RawMessage(`["test-certification"]`)
	technician := &technicians.Technician{
		TechnicianNumber:   uniqueCode("TECH"),
		FullName:           "Repository Test Technician",
		EmploymentStatus:   "active",
		AvailabilityStatus: "available",
		Certifications:     &certifications,
	}
	skill := &skills.Skill{Name: uniqueCode("SKILL"), IsActive: true}
	if err := skills.NewRepository(tx).Create(ctxA, skill); err != nil {
		t.Fatalf("create technician skill: %v", err)
	}
	technicianService := technicians.NewService(tx)
	err = technicianService.CreateWithSkills(ctxA, technician, []technicians.TechnicianSkill{{SkillID: skill.ID}})
	if err != nil {
		t.Fatalf("create technician with skills in one transaction: %v", err)
	}
	technicianRepo := technicians.NewRepository(tx)
	technicianSkills, err := technicianRepo.ListSkills(ctxA, technician.ID, page)
	if err != nil || len(technicianSkills.Items) != 1 {
		t.Fatalf("list technician skills = %d, error %v; want one", len(technicianSkills.Items), err)
	}
	if _, err := technicianRepo.GetByID(ctxA, technician.ID); err != nil {
		t.Fatalf("get technician: %v", err)
	}
	technicianB := &technicians.Technician{
		TechnicianNumber:   uniqueCode("TECH-B"),
		FullName:           "Tenant B technician",
		EmploymentStatus:   "active",
		AvailabilityStatus: "available",
	}
	if err := technicianRepo.Create(ctxB, technicianB); err != nil {
		t.Fatalf("create tenant B technician: %v", err)
	}
	if _, err := technicianRepo.GetByID(ctxA, technicianB.ID); apiStatus(err) != 404 {
		t.Fatalf("tenant A get tenant B technician status = %d, want 404", apiStatus(err))
	}
	if err := technicianRepo.Update(ctxA, technicianB.ID, &technicians.Technician{FullName: "Cross-tenant update"}); apiStatus(err) != 404 {
		t.Fatalf("tenant A update tenant B technician status = %d, want 404", apiStatus(err))
	}
	loadedTechnician, err := technicianRepo.GetByID(ctxA, technician.ID)
	if err != nil || loadedTechnician.Certifications == nil || string(*loadedTechnician.Certifications) != string(certifications) {
		t.Fatalf("technician JSONB round-trip = %v, error %v", loadedTechnician, err)
	}
	tenantBSkill := &skills.Skill{Name: uniqueCode("SKILL-B"), IsActive: true}
	if err := skills.NewRepository(tx).Create(ctxB, tenantBSkill); err != nil {
		t.Fatalf("create tenant B skill: %v", err)
	}
	failedTechnician := &technicians.Technician{
		TechnicianNumber:   uniqueCode("TECH-FAIL"),
		FullName:           "Should roll back",
		EmploymentStatus:   "active",
		AvailabilityStatus: "available",
	}
	if err := technicianService.CreateWithSkills(ctxA, failedTechnician, []technicians.TechnicianSkill{{SkillID: tenantBSkill.ID}}); err == nil {
		t.Fatal("technician creation succeeded with a cross-tenant skill")
	}
	if _, err := technicianRepo.GetByID(ctxA, failedTechnician.ID); apiStatus(err) != 404 {
		t.Fatalf("technician after skill failure status = %d, want 404", apiStatus(err))
	}

	workOrder := &work_orders.WorkOrder{
		WorkOrderNumber:    uniqueCode("WO"),
		ServiceRequestID:   &serviceRequest.ID,
		CustomerID:         customerA.ID,
		WorkOrderType:      "repair",
		ProblemDescription: "Integration test work",
		Priority:           "normal",
		Status:             "open",
	}
	requiredSkills := json.RawMessage(`["electrical"]`)
	workOrder.RequiredSkills = &requiredSkills
	assignment := work_orders.WorkOrderTechnician{
		TechnicianID:     technician.ID,
		AssignmentStatus: "assigned",
	}
	workOrderService, err := work_orders.NewService(tx, allowingStatusValidator{})
	if err != nil {
		t.Fatalf("construct work-order service: %v", err)
	}
	err = workOrderService.CreateWithAssignments(ctxA, workOrder, []work_orders.WorkOrderTechnician{assignment})
	if err != nil {
		t.Fatalf("create work order with assignment in one transaction: %v", err)
	}
	workOrderRepo := work_orders.NewRepository(tx)
	workOrderB := &work_orders.WorkOrder{
		WorkOrderNumber:    uniqueCode("WO-B"),
		ServiceRequestID:   &serviceRequestB.ID,
		CustomerID:         customerB.ID,
		WorkOrderType:      "repair",
		ProblemDescription: "Tenant B integration test work",
		Priority:           "normal",
		Status:             "open",
	}
	if err := workOrderRepo.Create(ctxB, workOrderB); err != nil {
		t.Fatalf("create tenant B work order: %v", err)
	}
	if _, err := workOrderRepo.GetByID(ctxA, workOrderB.ID); apiStatus(err) != 404 {
		t.Fatalf("tenant A get tenant B work order status = %d, want 404", apiStatus(err))
	}
	if err := workOrderRepo.Update(ctxA, workOrderB.ID, &work_orders.WorkOrder{ProblemDescription: "Cross-tenant update"}); apiStatus(err) != 404 {
		t.Fatalf("tenant A update tenant B work order status = %d, want 404", apiStatus(err))
	}
	loadedWorkOrder, err := workOrderRepo.GetByID(ctxA, workOrder.ID)
	if err != nil || loadedWorkOrder.RequiredSkills == nil || string(*loadedWorkOrder.RequiredSkills) != string(requiredSkills) {
		t.Fatalf("work-order JSONB round-trip = %v, error %v", loadedWorkOrder, err)
	}
	assignment.ID = uuid.Nil
	assignment.WorkOrderID = workOrder.ID
	assignments, err := workOrderRepo.ListAssignmentsByWorkOrder(ctxA, workOrder.ID, page)
	if err != nil || len(assignments.Items) != 1 {
		t.Fatalf("list assignments created with work order = %d, error %v; want one", len(assignments.Items), err)
	}
	assignment.ID = assignments.Items[0].ID
	if _, err := workOrderRepo.GetByID(ctxA, workOrder.ID); err != nil {
		t.Fatalf("get work order: %v", err)
	}
	workOrder.Status = "closed"
	if err := workOrderRepo.Update(ctxA, workOrder.ID, workOrder); err != nil {
		t.Fatalf("update work order fields: %v", err)
	}
	updatedWorkOrder, err := workOrderRepo.GetByID(ctxA, workOrder.ID)
	if err != nil {
		t.Fatalf("get work order after generic update: %v", err)
	}
	if updatedWorkOrder.Status != "open" {
		t.Fatalf("generic Update changed work-order status to %q; status must change with history", updatedWorkOrder.Status)
	}
	workOrder.Status = updatedWorkOrder.Status
	if _, err := workOrderRepo.GetAssignmentByID(ctxA, assignment.ID); err != nil {
		t.Fatalf("get work-order assignment: %v", err)
	}
	assignments, err = workOrderRepo.ListAssignmentsByWorkOrder(ctxA, workOrder.ID, page)
	if err != nil || len(assignments.Items) != 1 {
		t.Fatalf("list assignments by work order = %d, error %v; want one", len(assignments.Items), err)
	}
	technicianAssignments, err := workOrderRepo.ListAssignmentsByTechnician(ctxA, technician.ID, page)
	if err != nil || len(technicianAssignments.Items) != 1 {
		t.Fatalf("list assignments by technician = %d, error %v; want one", len(technicianAssignments.Items), err)
	}
	technicianOrders, err := workOrderRepo.ListByTechnician(ctxA, technician.ID, page)
	if err != nil || len(technicianOrders.Items) != 1 {
		t.Fatalf("list work orders by technician = %d, error %v; want one", len(technicianOrders.Items), err)
	}

	if err := workOrderRepo.CreateHistory(ctxA, &work_orders.WorkOrderStatusHistory{
		WorkOrderID: workOrder.ID,
		NewStatus:   "open",
		ChangedBy:   &user.ID,
	}); err != nil {
		t.Fatalf("create work-order history: %v", err)
	}
	userB := &users.User{
		FullName:     "Repository Test User B",
		Email:        uniqueCode("user-b") + "@example.test",
		PasswordHash: "test-hash",
		Status:       users.StatusActive,
	}
	if err := userRepo.Create(ctxB, userB); err != nil {
		t.Fatalf("create tenant B user: %v", err)
	}
	rejectingService, err := work_orders.NewService(tx, rejectingStatusValidator{})
	if err != nil {
		t.Fatalf("construct rejecting work-order service: %v", err)
	}
	if err := rejectingService.ChangeStatus(ctxA, workOrder.ID, "closed", &user.ID, nil); apiStatus(err) != 409 {
		t.Fatalf("rejected transition status = %d, want 409", apiStatus(err))
	}
	rejectCheck, err := workOrderRepo.GetByID(ctxA, workOrder.ID)
	if err != nil {
		t.Fatalf("get work order after rejected transition: %v", err)
	}
	if rejectCheck.Status != "open" {
		t.Fatalf("work order after rejected transition = %q, want open", rejectCheck.Status)
	}

	allowingService, err := work_orders.NewService(tx, allowingStatusValidator{})
	if err != nil {
		t.Fatalf("construct work-order service: %v", err)
	}
	if err := allowingService.ChangeStatus(ctxA, workOrder.ID, "closed", &userB.ID, nil); apiStatus(err) != 409 {
		t.Fatalf("cross-tenant history actor status = %d, want 409", apiStatus(err))
	}
	rollbackCheck, err := workOrderRepo.GetByID(ctxA, workOrder.ID)
	if err != nil {
		t.Fatalf("get work order after failed history insert: %v", err)
	}
	if rollbackCheck.Status != "open" {
		t.Fatalf("work order after failed history insert = %q, want open", rollbackCheck.Status)
	}
	history, err := workOrderRepo.ListHistory(ctxA, workOrder.ID, page)
	if err != nil || len(history.Items) != 1 {
		t.Fatalf("list work-order history after failed insert = %d, error %v; want one", len(history.Items), err)
	}
	if err := allowingService.ChangeStatus(ctxA, workOrder.ID, "in_progress", &user.ID, nil); err != nil {
		t.Fatalf("change work-order status with history: %v", err)
	}
	changedWorkOrder, err := workOrderRepo.GetByID(ctxA, workOrder.ID)
	if err != nil {
		t.Fatalf("get work order after valid status change: %v", err)
	}
	if changedWorkOrder.Status != "in_progress" {
		t.Fatalf("work order after valid status change = %q, want in_progress", changedWorkOrder.Status)
	}
	history, err = workOrderRepo.ListHistory(ctxA, workOrder.ID, page)
	if err != nil || len(history.Items) != 2 {
		t.Fatalf("list work-order history after success = %d, error %v; want two", len(history.Items), err)
	}
	foundChange := false
	for _, entry := range history.Items {
		if entry.NewStatus == "in_progress" && entry.PreviousStatus != nil && *entry.PreviousStatus == "open" {
			foundChange = true
		}
	}
	if !foundChange {
		t.Fatal("status history does not contain the committed transition")
	}

	inspectionRepo := field_execution.NewRepository(tx)
	inspectionService := field_execution.NewService(tx)
	template := &field_execution.InspectionTemplate{
		Name:     "Repository test template",
		Version:  1,
		IsActive: true,
	}
	if err := inspectionRepo.CreateTemplate(ctxA, template); err != nil {
		t.Fatalf("create inspection template: %v", err)
	}
	if _, err := inspectionRepo.GetTemplateByID(ctxA, template.ID); err != nil {
		t.Fatalf("get inspection template: %v", err)
	}
	templateItem := &field_execution.InspectionTemplateItem{
		TemplateID:   template.ID,
		Question:     "Did the test pass?",
		ResponseType: "boolean",
		IsRequired:   true,
		DisplayOrder: 1,
	}
	if err := inspectionRepo.CreateTemplateItem(ctxA, templateItem); err != nil {
		t.Fatalf("create inspection template item: %v", err)
	}
	templateItems, err := inspectionRepo.ListTemplateItems(ctxA, template.ID, page)
	if err != nil || len(templateItems.Items) != 1 {
		t.Fatalf("list inspection template items = %d, error %v; want one", len(templateItems.Items), err)
	}
	inspection := &field_execution.Inspection{
		WorkOrderID:      workOrder.ID,
		TemplateID:       &template.ID,
		InspectionNumber: uniqueCode("INSP"),
		Status:           "in_progress",
	}
	if err := inspectionService.CreateInspectionWithResponses(ctxA, inspection, []field_execution.InspectionResponse{
		{TemplateItemID: templateItem.ID},
	}); err != nil {
		t.Fatalf("create inspection with responses in one transaction: %v", err)
	}
	if _, err := inspectionRepo.GetInspectionByID(ctxA, inspection.ID); err != nil {
		t.Fatalf("get inspection: %v", err)
	}
	inspections, err := inspectionRepo.ListInspectionsByWorkOrder(ctxA, workOrder.ID, page)
	if err != nil || len(inspections.Items) != 1 {
		t.Fatalf("list inspections by work order = %d, error %v; want one", len(inspections.Items), err)
	}
	responses, err := inspectionRepo.ListResponses(ctxA, inspection.ID, page)
	if err != nil || len(responses.Items) != 1 {
		t.Fatalf("list inspection responses = %d, error %v; want one", len(responses.Items), err)
	}

	reportRepo := service_reports.NewRepository(tx)
	reportService, err := service_reports.NewService(tx, allowingStatusValidator{})
	if err != nil {
		t.Fatalf("construct service-report service: %v", err)
	}
	failedReport := &service_reports.ServiceReport{
		WorkOrderID:  workOrder.ID,
		ReportNumber: uniqueCode("RPT-FAIL"),
		TechnicianID: technician.ID,
	}
	if err := reportService.SubmitWithStatusChange(ctxA, failedReport, "closed", &userB.ID, nil); apiStatus(err) != 409 {
		t.Fatalf("report submission with cross-tenant history actor status = %d, want 409", apiStatus(err))
	}
	if _, err := reportRepo.GetByID(ctxA, failedReport.ID); apiStatus(err) != 404 {
		t.Fatalf("report after failed status history insert status = %d, want 404", apiStatus(err))
	}
	statusAfterReportFailure, err := workOrderRepo.GetByID(ctxA, workOrder.ID)
	if err != nil {
		t.Fatalf("get work order after failed report submission: %v", err)
	}
	if statusAfterReportFailure.Status != "in_progress" {
		t.Fatalf("work order after failed report submission = %q, want in_progress", statusAfterReportFailure.Status)
	}
	report := &service_reports.ServiceReport{
		WorkOrderID:  workOrder.ID,
		ReportNumber: uniqueCode("RPT"),
		TechnicianID: technician.ID,
	}
	if err := reportService.SubmitWithStatusChange(ctxA, report, "closed", &user.ID, nil); err != nil {
		t.Fatalf("submit service report with work-order status change: %v", err)
	}
	if _, err := reportRepo.GetByID(ctxA, report.ID); err != nil {
		t.Fatalf("get submitted service report: %v", err)
	}
	closedWorkOrder, err := workOrderRepo.GetByID(ctxA, workOrder.ID)
	if err != nil || closedWorkOrder.Status != "closed" {
		t.Fatalf("work order after report submission = %v, error %v; want closed", closedWorkOrder, err)
	}
	reports, err := reportRepo.ListByWorkOrder(ctxA, workOrder.ID, page)
	if err != nil || len(reports.Items) != 1 {
		t.Fatalf("list reports by work order = %d, error %v; want one", len(reports.Items), err)
	}

	attachmentRepo := attachments.NewRepository(tx)
	attachment := &attachments.Attachment{
		UploadedBy:      &user.ID,
		WorkOrderID:     &workOrder.ID,
		PublicID:        uniqueCode("file"),
		SecureURL:       "https://example.test/attachment",
		StorageProvider: "cloudinary",
	}
	if err := attachmentRepo.Create(ctxA, attachment); err != nil {
		t.Fatalf("create attachment metadata: %v", err)
	}
	if _, err := attachmentRepo.GetByID(ctxA, attachment.ID); err != nil {
		t.Fatalf("get attachment metadata: %v", err)
	}
	attachmentsPage, err := attachmentRepo.ListByWorkOrder(ctxA, workOrder.ID, page)
	if err != nil || len(attachmentsPage.Items) != 1 {
		t.Fatalf("list attachments = %d, error %v; want one", len(attachmentsPage.Items), err)
	}
	attachmentB := &attachments.Attachment{
		UploadedBy:      &userB.ID,
		WorkOrderID:     &workOrderB.ID,
		PublicID:        uniqueCode("file-b"),
		SecureURL:       "https://example.test/tenant-b-attachment",
		StorageProvider: "cloudinary",
	}
	if err := attachmentRepo.Create(ctxB, attachmentB); err != nil {
		t.Fatalf("create tenant B attachment metadata: %v", err)
	}
	if _, err := attachmentRepo.GetByID(ctxA, attachmentB.ID); apiStatus(err) != 404 {
		t.Fatalf("tenant A get tenant B attachment status = %d, want 404", apiStatus(err))
	}
	tenantAAttachments, err := attachmentRepo.ListByWorkOrder(ctxA, workOrderB.ID, page)
	if err != nil || len(tenantAAttachments.Items) != 0 {
		t.Fatalf("tenant A list attachments for tenant B work order = %d, error %v; want zero", len(tenantAAttachments.Items), err)
	}

	notificationRepo := notifications.NewRepository(tx)
	notification := &notifications.Notification{
		UserID:           user.ID,
		Title:            "Repository test",
		Message:          "Test notification",
		NotificationType: "work_order",
	}
	if err := notificationRepo.Create(ctxA, notification); err != nil {
		t.Fatalf("create notification: %v", err)
	}
	notificationB := &notifications.Notification{
		UserID:           userB.ID,
		Title:            "Tenant B notification",
		Message:          "Tenant B test notification",
		NotificationType: "work_order",
	}
	if err := notificationRepo.Create(ctxB, notificationB); err != nil {
		t.Fatalf("create tenant B notification: %v", err)
	}
	if _, err := notificationRepo.GetByID(ctxA, notificationB.ID); apiStatus(err) != 404 {
		t.Fatalf("tenant A get tenant B notification status = %d, want 404", apiStatus(err))
	}
	tenantANotifications, err := notificationRepo.ListByUser(ctxA, userB.ID, page)
	if err != nil || len(tenantANotifications.Items) != 0 {
		t.Fatalf("tenant A list tenant B notifications = %d, error %v; want zero", len(tenantANotifications.Items), err)
	}
	if err := notificationRepo.MarkRead(ctxA, notificationB.ID, userB.ID, time.Now().UTC()); apiStatus(err) != 404 {
		t.Fatalf("tenant A mark tenant B notification read status = %d, want 404", apiStatus(err))
	}
	notificationsPage, err := notificationRepo.ListByUser(ctxA, user.ID, page)
	if err != nil || len(notificationsPage.Items) != 1 {
		t.Fatalf("list notifications = %d, error %v; want one", len(notificationsPage.Items), err)
	}
	unreadPage, err := notificationRepo.ListByUser(ctxA, user.ID, repositories.Pagination{
		PageSize: 10,
		Filters:  map[string]string{"unread": "true"},
	})
	if err != nil || len(unreadPage.Items) != 1 {
		t.Fatalf("list unread notifications = %d, error %v; want one", len(unreadPage.Items), err)
	}
	if err := notificationRepo.MarkRead(ctxA, notification.ID, user.ID, time.Now().UTC()); err != nil {
		t.Fatalf("mark notification read: %v", err)
	}
	readNotification, err := notificationRepo.GetByID(ctxA, notification.ID)
	if err != nil || readNotification.ReadAt == nil {
		t.Fatalf("get read notification = %+v, error %v", readNotification, err)
	}
	unreadPage, err = notificationRepo.ListByUser(ctxA, user.ID, repositories.Pagination{
		PageSize: 10,
		Filters:  map[string]string{"unread": "true"},
	})
	if err != nil || len(unreadPage.Items) != 0 {
		t.Fatalf("unread notifications after MarkRead = %d, error %v; want zero", len(unreadPage.Items), err)
	}

	auditRepo := audit.NewRepository(tx)
	auditEntry := &audit.AuditLog{
		ActorUserID: &user.ID,
		Action:      "repository.test",
		EntityType:  "work_order",
		EntityID:    &workOrder.ID,
	}
	if err := auditRepo.Create(ctxA, auditEntry); err != nil {
		t.Fatalf("create audit log: %v", err)
	}
	if _, err := auditRepo.GetByID(ctxA, auditEntry.ID); err != nil {
		t.Fatalf("get audit log: %v", err)
	}

	if _, err := customerRepo.GetByID(context.Background(), customerA.ID); apiStatus(err) != 401 {
		t.Fatalf("missing-tenant GetByID status = %d, want 401", apiStatus(err))
	}
}

func createTenant(t *testing.T, db *gorm.DB) tenant.Tenant {
	t.Helper()
	record := tenant.Tenant{
		ID:     uuid.New(),
		Name:   fmt.Sprintf("Repository test %s", uuid.NewString()),
		Status: tenant.TenantStatusActive,
	}
	if err := db.Create(&record).Error; err != nil {
		t.Fatalf("create test tenant: %v", err)
	}
	return record
}

func uniqueCode(prefix string) string {
	return fmt.Sprintf("%s-%s", prefix, uuid.NewString())
}

func apiStatus(err error) int {
	if err == nil {
		return 0
	}
	if apiErr, ok := err.(*response.APIError); ok {
		return apiErr.Status
	}
	return -1
}

type rejectingStatusValidator struct{}

func (rejectingStatusValidator) ValidateStatusTransition(context.Context, string, string) error {
	return response.Conflict("The requested work-order transition is not permitted.")
}

type allowingStatusValidator struct{}

func (allowingStatusValidator) ValidateStatusTransition(context.Context, string, string) error {
	return nil
}

func testTransactionHelper(t *testing.T, db *gorm.DB) {
	t.Helper()
	ctx := context.Background()
	committedIDs := []uuid.UUID{uuid.New(), uuid.New()}
	t.Cleanup(func() {
		if err := db.Where("id IN ?", committedIDs).Delete(&tenant.Tenant{}).Error; err != nil {
			t.Errorf("clean up committed transaction test rows: %v", err)
		}
	})

	err := dbtransactions.WithTransaction(ctx, db, func(tx *gorm.DB) error {
		records := []tenant.Tenant{
			{ID: committedIDs[0], Name: fmt.Sprintf("Transaction commit %s", committedIDs[0]), Status: tenant.TenantStatusActive},
			{ID: committedIDs[1], Name: fmt.Sprintf("Transaction commit %s", committedIDs[1]), Status: tenant.TenantStatusActive},
		}
		if err := tx.Create(&records).Error; err != nil {
			return err
		}

		var transactionCount int64
		if err := tx.Model(&tenant.Tenant{}).Where("id IN ?", committedIDs).Count(&transactionCount).Error; err != nil {
			return err
		}
		if transactionCount != int64(len(committedIDs)) {
			return fmt.Errorf("transaction connection sees %d writes, want %d", transactionCount, len(committedIDs))
		}

		var globallyVisible int64
		if err := db.Model(&tenant.Tenant{}).Where("id IN ?", committedIDs).Count(&globallyVisible).Error; err != nil {
			return err
		}
		if globallyVisible != 0 {
			return errors.New("writes inside the transaction were visible through the root database")
		}
		return nil
	})
	if err != nil {
		t.Fatalf("successful transaction: %v", err)
	}

	var committedCount int64
	if err := db.Model(&tenant.Tenant{}).Where("id IN ?", committedIDs).Count(&committedCount).Error; err != nil {
		t.Fatalf("count committed transaction rows: %v", err)
	}
	if committedCount != int64(len(committedIDs)) {
		t.Fatalf("committed rows = %d, want %d", committedCount, len(committedIDs))
	}

	rolledBackID := uuid.New()
	callbackErr := errors.New("abort transaction test")
	err = dbtransactions.WithTransaction(ctx, db, func(tx *gorm.DB) error {
		record := tenant.Tenant{
			ID:     rolledBackID,
			Name:   fmt.Sprintf("Transaction rollback %s", rolledBackID),
			Status: tenant.TenantStatusActive,
		}
		if err := tx.Create(&record).Error; err != nil {
			return err
		}
		return callbackErr
	})
	if !errors.Is(err, callbackErr) {
		t.Fatalf("failed transaction error = %v, want callback error %v", err, callbackErr)
	}

	var rolledBackCount int64
	if err := db.Model(&tenant.Tenant{}).Where("id = ?", rolledBackID).Count(&rolledBackCount).Error; err != nil {
		t.Fatalf("count rolled-back transaction row: %v", err)
	}
	if rolledBackCount != 0 {
		t.Fatalf("rolled-back row count = %d, want 0", rolledBackCount)
	}
}

func testWorkOrderTransactions(t *testing.T, db *gorm.DB) {
	t.Helper()
	ctx := context.Background()
	testTenant := createTenant(t, db)
	tenantContext := tenancy.WithTenantID(ctx, testTenant.ID)
	customer := &customers.Customer{
		CustomerNumber: uniqueCode("TX-CUS"),
		CustomerType:   customers.CustomerTypeBusiness,
		Name:           "Transaction integration customer",
		Status:         "active",
	}
	if err := customers.NewRepository(db).Create(tenantContext, customer); err != nil {
		t.Fatalf("create transaction test customer: %v", err)
	}
	t.Cleanup(func() {
		if err := db.Where("tenant_id = ?", testTenant.ID).Delete(&work_orders.WorkOrderStatusHistory{}).Error; err != nil {
			t.Errorf("clean up transaction test history: %v", err)
		}
		if err := db.Where("tenant_id = ?", testTenant.ID).Delete(&work_orders.WorkOrder{}).Error; err != nil {
			t.Errorf("clean up transaction test work orders: %v", err)
		}
		if err := db.Delete(customer).Error; err != nil {
			t.Errorf("clean up transaction test customer: %v", err)
		}
		if err := db.Delete(&testTenant).Error; err != nil {
			t.Errorf("clean up transaction test tenant: %v", err)
		}
	})

	committedOrder := &work_orders.WorkOrder{
		WorkOrderNumber:    uniqueCode("TX-WO"),
		CustomerID:         customer.ID,
		WorkOrderType:      "repair",
		ProblemDescription: "Successful transaction",
		Priority:           "normal",
		Status:             "open",
	}
	err := dbtransactions.WithTransaction(tenantContext, db, func(tx *gorm.DB) error {
		repo := work_orders.NewRepository(tx)
		if err := repo.Create(tenantContext, committedOrder); err != nil {
			return err
		}
		return repo.CreateHistory(tenantContext, &work_orders.WorkOrderStatusHistory{
			WorkOrderID: committedOrder.ID,
			NewStatus:   "open",
		})
	})
	if err != nil {
		t.Fatalf("commit work order and history: %v", err)
	}
	repo := work_orders.NewRepository(db)
	if _, err := repo.GetByID(tenantContext, committedOrder.ID); err != nil {
		t.Fatalf("read committed work order: %v", err)
	}
	history, err := repo.ListHistory(tenantContext, committedOrder.ID, repositories.Pagination{PageSize: 10})
	if err != nil || len(history.Items) != 1 {
		t.Fatalf("committed work-order history = %d, error %v; want one", len(history.Items), err)
	}

	failedOrder := &work_orders.WorkOrder{
		WorkOrderNumber:    uniqueCode("TX-FAIL"),
		CustomerID:         customer.ID,
		WorkOrderType:      "repair",
		ProblemDescription: "Failed transaction",
		Priority:           "normal",
		Status:             "open",
	}
	err = dbtransactions.WithTransaction(tenantContext, db, func(tx *gorm.DB) error {
		transactionRepo := work_orders.NewRepository(tx)
		if err := transactionRepo.Create(tenantContext, failedOrder); err != nil {
			return err
		}
		invalidActorID := uuid.New()
		return transactionRepo.CreateHistory(tenantContext, &work_orders.WorkOrderStatusHistory{
			WorkOrderID: failedOrder.ID,
			NewStatus:   "open",
			ChangedBy:   &invalidActorID,
		})
	})
	if err == nil {
		t.Fatal("transaction with invalid history actor unexpectedly committed")
	}
	var workOrderCount, historyCount int64
	if err := db.Model(&work_orders.WorkOrder{}).Where("tenant_id = ? AND id = ?", testTenant.ID, failedOrder.ID).Count(&workOrderCount).Error; err != nil {
		t.Fatalf("count failed transaction work order: %v", err)
	}
	if err := db.Model(&work_orders.WorkOrderStatusHistory{}).Where("tenant_id = ? AND work_order_id = ?", testTenant.ID, failedOrder.ID).Count(&historyCount).Error; err != nil {
		t.Fatalf("count failed transaction history: %v", err)
	}
	if workOrderCount != 0 || historyCount != 0 {
		t.Fatalf("failed transaction left %d work orders and %d history rows; want neither", workOrderCount, historyCount)
	}
}
