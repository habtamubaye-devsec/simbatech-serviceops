package work_orders

import "context"

type StatusTransitionValidator interface {
	ValidateStatusTransition(ctx context.Context, currentStatus, requestedStatus string) error
}
