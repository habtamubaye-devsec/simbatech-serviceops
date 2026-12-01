package main

import (
	"errors"
	"fmt"
	"log"
	"net/http"
	"os"

	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/config"
	"github.com/habtamubaye-devsec/simbatech-serviceops/backend/internal/server"
)

func main() {
	logger := log.New(os.Stdout, "serviceops-api: ", log.LstdFlags)
	cfg, err := config.Load()
	if err != nil {
		logger.Fatalf("load config: %v", err)
	}

	addr := fmt.Sprintf(":%d", cfg.Port)
	api := &http.Server{
		Addr:    addr,
		Handler: server.New(),
	}

	logger.Printf("starting API on %s", addr)
	if err := api.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
		logger.Fatal(err)
	}
}
