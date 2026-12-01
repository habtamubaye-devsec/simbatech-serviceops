package config

import "testing"

func TestLoadDefaultsToPort8080(t *testing.T) {
	t.Setenv("PORT", "")

	got, err := Load()
	if err != nil {
		t.Fatalf("Load() error = %v", err)
	}
	if got.Port != 8080 {
		t.Fatalf("Port = %d, want 8080", got.Port)
	}
}

func TestLoadUsesPortEnvironmentVariable(t *testing.T) {
	t.Setenv("PORT", "9090")

	got, err := Load()
	if err != nil {
		t.Fatalf("Load() error = %v", err)
	}
	if got.Port != 9090 {
		t.Fatalf("Port = %d, want 9090", got.Port)
	}
}

func TestLoadRejectsInvalidPort(t *testing.T) {
	t.Setenv("PORT", "invalid")

	if _, err := Load(); err == nil {
		t.Fatal("Load() error = nil, want invalid PORT error")
	}
}
