package modelmapping

import (
	"sort"
	"strings"
	"sync"
	"testing"

	"gorm.io/driver/postgres"
	"gorm.io/gorm/schema"

	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/assets"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/attachments"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/audit"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/customers"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/field_execution"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/locations"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/notifications"
	organizationconfig "github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/organization_config"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/rbac"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/service_reports"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/service_requests"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/skills"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/technicians"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/tenant"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/users"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/modules/work_orders"
)

type modelCase struct {
	model       any
	table       string
	columns     string
	nullable    string
	tenantOwned bool
}

func TestModelsMatchMigrationColumnsAndNullability(t *testing.T) {
	tests := []modelCase{
		{&tenant.Tenant{}, "tenants", "id name registration_number industry email phone address logo_url status created_at updated_at", "registration_number industry email phone address logo_url", false},
		{&users.User{}, "users", "id tenant_id full_name email phone password_hash status last_login_at created_at updated_at", "phone last_login_at", true},
		{&rbac.Role{}, "roles", "id tenant_id name description created_at updated_at", "description", true},
		{&rbac.Permission{}, "permissions", "id code description", "description", false},
		{&rbac.UserRole{}, "user_roles", "id tenant_id user_id role_id created_at", "", true},
		{&rbac.RolePermission{}, "role_permissions", "id tenant_id role_id permission_id", "", true},
		{&customers.Customer{}, "customers", "id tenant_id customer_number customer_type name email phone address status created_at updated_at", "email phone address", true},
		{&locations.CustomerLocation{}, "customer_locations", "id tenant_id customer_id name address city latitude longitude contact_person contact_phone created_at updated_at", "city latitude longitude contact_person contact_phone", true},
		{&assets.Asset{}, "assets", "id tenant_id customer_id location_id asset_number name category manufacturer model serial_number installation_date warranty_expiry status created_at updated_at", "location_id category manufacturer model serial_number installation_date warranty_expiry", true},
		{&organizationconfig.ServiceCategory{}, "service_categories", "id tenant_id name description is_active created_at updated_at", "description", true},
		{&organizationconfig.Team{}, "teams", "id tenant_id name description is_active created_at updated_at", "description", true},
		{&organizationconfig.WorkingCalendar{}, "working_calendars", "id tenant_id name timezone weekly_schedule holidays is_active created_at updated_at", "holidays", true},
		{&technicians.Technician{}, "technicians", "id tenant_id user_id team_id working_calendar_id technician_number full_name phone email profile_photo_url employment_status availability_status experience_years certifications service_coverage_areas created_at updated_at", "user_id team_id working_calendar_id phone email profile_photo_url experience_years certifications service_coverage_areas", true},
		{&skills.Skill{}, "skills", "id tenant_id name description is_active created_at updated_at", "description", true},
		{&technicians.TechnicianSkill{}, "technician_skills", "id tenant_id technician_id skill_id proficiency_level years_of_experience verified verified_at created_at", "proficiency_level years_of_experience verified_at", true},
		{&service_requests.ServiceRequest{}, "service_requests", "id tenant_id request_number customer_id location_id asset_id service_category_id subject description priority status requested_at created_at updated_at", "location_id asset_id service_category_id", true},
		{&work_orders.WorkOrder{}, "work_orders", "id tenant_id work_order_number service_request_id customer_id location_id asset_id service_category_id assigned_team_id work_order_type problem_description work_instructions priority status scheduled_at scheduled_end_at estimated_duration_minutes actual_duration_minutes required_skills required_tools required_materials internal_notes customer_visible_notes completion_date created_at updated_at sla_policy_id", "service_request_id location_id asset_id service_category_id assigned_team_id work_instructions scheduled_at scheduled_end_at estimated_duration_minutes actual_duration_minutes required_skills required_tools required_materials internal_notes customer_visible_notes completion_date sla_policy_id", true},
		{&work_orders.WorkOrderTechnician{}, "work_order_technicians", "id tenant_id work_order_id technician_id assignment_status assigned_at accepted_at completed_at created_at", "accepted_at completed_at", true},
		{&work_orders.WorkOrderStatusHistory{}, "work_order_status_history", "id tenant_id work_order_id previous_status new_status changed_by change_reason changed_at", "previous_status changed_by change_reason", true},
		{&field_execution.InspectionTemplate{}, "inspection_templates", "id tenant_id name description service_category_id version is_active created_at updated_at", "description service_category_id", true},
		{&field_execution.InspectionTemplateItem{}, "inspection_template_items", "id tenant_id template_id question response_type is_required display_order options created_at", "options", true},
		{&field_execution.Inspection{}, "inspections", "id tenant_id work_order_id template_id technician_id inspection_number status started_at completed_at general_notes created_at updated_at", "template_id technician_id started_at completed_at general_notes", true},
		{&field_execution.InspectionResponse{}, "inspection_responses", "id tenant_id inspection_id template_item_id response_value notes is_passed responded_at", "response_value notes is_passed", true},
		{&service_reports.ServiceReport{}, "service_reports", "id tenant_id work_order_id inspection_id report_number technician_id work_performed findings recommendations completion_summary customer_feedback reported_at created_at updated_at", "inspection_id work_performed findings recommendations completion_summary customer_feedback", true},
		{&attachments.Attachment{}, "attachments", "id tenant_id uploaded_by work_order_id service_request_id service_report_id storage_provider public_id secure_url original_filename resource_type format file_size_bytes created_at", "uploaded_by work_order_id service_request_id service_report_id original_filename resource_type format file_size_bytes", true},
		{&notifications.Notification{}, "notifications", "id tenant_id user_id title message notification_type reference_type reference_id payload read_at created_at", "reference_type reference_id payload read_at", true},
		{&audit.AuditLog{}, "audit_logs", "id tenant_id actor_user_id action entity_type entity_id description old_values new_values ip_address user_agent request_id created_at", "actor_user_id entity_id description old_values new_values ip_address user_agent request_id", true},
	}

	for _, tt := range tests {
		t.Run(tt.table, func(t *testing.T) {
			s := parseModel(t, tt.model)
			if s.Table != tt.table {
				t.Fatalf("table = %q, want %q", s.Table, tt.table)
			}

			wantColumns := strings.Fields(tt.columns)
			sort.Strings(wantColumns)
			var gotColumns []string
			for column := range s.FieldsByDBName {
				gotColumns = append(gotColumns, column)
			}
			sort.Strings(gotColumns)
			if strings.Join(gotColumns, " ") != strings.Join(wantColumns, " ") {
				t.Fatalf("columns = %v, want %v", gotColumns, wantColumns)
			}

			nullable := makeSet(tt.nullable)
			for _, column := range wantColumns {
				field := s.FieldsByDBName[column]
				gotNotNull := field.NotNull || field.PrimaryKey
				wantNotNull := !nullable[column]
				if gotNotNull != wantNotNull {
					t.Errorf("%s not-null = %t, want %t", column, gotNotNull, wantNotNull)
				}
			}

			if len(s.PrimaryFields) != 1 || s.PrimaryFields[0].DBName != "id" {
				t.Errorf("primary fields = %v, want [id]", s.PrimaryFields)
			}

			if tt.tenantOwned {
				if _, ok := s.Relationships.Relations["Tenant"]; !ok {
					t.Error("missing Tenant association")
				}
			}
		})
	}
}

func TestPostgresColumnTypes(t *testing.T) {
	tests := []struct {
		model  any
		column string
		want   string
	}{
		{&tenant.Tenant{}, "id", "uuid"},
		{&tenant.Tenant{}, "name", "varchar(150)"},
		{&tenant.Tenant{}, "created_at", "timestamptz"},
		{&users.User{}, "last_login_at", "timestamptz"},
		{&organizationconfig.WorkingCalendar{}, "weekly_schedule", "jsonb"},
		{&locations.CustomerLocation{}, "latitude", "numeric(10,7)"},
		{&assets.Asset{}, "installation_date", "date"},
		{&work_orders.WorkOrder{}, "required_skills", "jsonb"},
		{&attachments.Attachment{}, "file_size_bytes", "bigint"},
		{&audit.AuditLog{}, "ip_address", "inet"},
	}
	dialector := postgres.New(postgres.Config{})
	for _, tt := range tests {
		s := parseModel(t, tt.model)
		field := s.FieldsByDBName[tt.column]
		if field == nil {
			t.Fatalf("%s has no column %q", s.Table, tt.column)
		}
		if got := strings.ToLower(dialector.DataTypeOf(field)); got != tt.want {
			t.Errorf("%s.%s type = %q, want %q", s.Table, tt.column, got, tt.want)
		}
	}
}

func TestTenantScopedAssociationsUseTenantKeys(t *testing.T) {
	tests := []struct {
		model   any
		name    string
		kind    schema.RelationshipType
		columns [][2]string
	}{
		{&users.User{}, "Tenant", schema.BelongsTo, [][2]string{{"tenant_id", "id"}}},
		{&rbac.UserRole{}, "User", schema.BelongsTo, [][2]string{{"tenant_id", "tenant_id"}, {"user_id", "id"}}},
		{&rbac.UserRole{}, "Role", schema.BelongsTo, [][2]string{{"tenant_id", "tenant_id"}, {"role_id", "id"}}},
		{&rbac.RolePermission{}, "Role", schema.BelongsTo, [][2]string{{"tenant_id", "tenant_id"}, {"role_id", "id"}}},
		{&locations.CustomerLocation{}, "Customer", schema.BelongsTo, [][2]string{{"tenant_id", "tenant_id"}, {"customer_id", "id"}}},
		{&assets.Asset{}, "Customer", schema.BelongsTo, [][2]string{{"tenant_id", "tenant_id"}, {"customer_id", "id"}}},
		{&assets.Asset{}, "Location", schema.BelongsTo, [][2]string{{"tenant_id", "tenant_id"}, {"customer_id", "customer_id"}, {"location_id", "id"}}},
		{&technicians.Technician{}, "User", schema.BelongsTo, [][2]string{{"tenant_id", "tenant_id"}, {"user_id", "id"}}},
		{&technicians.Technician{}, "Team", schema.BelongsTo, [][2]string{{"tenant_id", "tenant_id"}, {"team_id", "id"}}},
		{&technicians.Technician{}, "WorkingCalendar", schema.BelongsTo, [][2]string{{"tenant_id", "tenant_id"}, {"working_calendar_id", "id"}}},
		{&technicians.TechnicianSkill{}, "Skill", schema.BelongsTo, [][2]string{{"tenant_id", "tenant_id"}, {"skill_id", "id"}}},
		{&service_requests.ServiceRequest{}, "Asset", schema.BelongsTo, [][2]string{{"tenant_id", "tenant_id"}, {"customer_id", "customer_id"}, {"asset_id", "id"}}},
		{&work_orders.WorkOrder{}, "Location", schema.BelongsTo, [][2]string{{"tenant_id", "tenant_id"}, {"customer_id", "customer_id"}, {"location_id", "id"}}},
		{&work_orders.WorkOrder{}, "Asset", schema.BelongsTo, [][2]string{{"tenant_id", "tenant_id"}, {"customer_id", "customer_id"}, {"asset_id", "id"}}},
		{&work_orders.WorkOrderTechnician{}, "Technician", schema.BelongsTo, [][2]string{{"tenant_id", "tenant_id"}, {"technician_id", "id"}}},
		{&work_orders.WorkOrderStatusHistory{}, "User", schema.BelongsTo, [][2]string{{"tenant_id", "tenant_id"}, {"changed_by", "id"}}},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			s := parseModel(t, tt.model)
			rel, ok := s.Relationships.Relations[tt.name]
			if !ok {
				t.Fatalf("missing relationship %q on %s", tt.name, s.Table)
			}
			if rel.Type != tt.kind {
				t.Fatalf("relationship type = %s, want %s", rel.Type, tt.kind)
			}

			var got [][2]string
			for _, ref := range rel.References {
				if ref.ForeignKey != nil && ref.PrimaryKey != nil {
					got = append(got, [2]string{ref.ForeignKey.DBName, ref.PrimaryKey.DBName})
				}
			}
			if len(got) != len(tt.columns) {
				t.Fatalf("relationship keys = %v, want %v", got, tt.columns)
			}
			for _, want := range tt.columns {
				if !containsPair(got, want) {
					t.Errorf("relationship keys %v missing mapping %v", got, want)
				}
			}
		})
	}
}

func parseModel(t *testing.T, model any) *schema.Schema {
	t.Helper()
	s, err := schema.Parse(model, &sync.Map{}, schema.NamingStrategy{})
	if err != nil {
		t.Fatalf("parse model %T: %v", model, err)
	}
	return s
}

func makeSet(values string) map[string]bool {
	set := make(map[string]bool)
	for _, value := range strings.Fields(values) {
		set[value] = true
	}
	return set
}

func containsPair(pairs [][2]string, want [2]string) bool {
	for _, pair := range pairs {
		if pair == want {
			return true
		}
	}
	return false
}
