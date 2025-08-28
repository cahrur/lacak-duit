package main

import (
	"log"
	"tracking-duit-backend/config"
	"tracking-duit-backend/controllers"
	"tracking-duit-backend/middlewares"
	"tracking-duit-backend/repositories"
	"tracking-duit-backend/services"

	"github.com/gin-gonic/gin"
)

func main() {
	config.LoadConfig()
	config.ConnectDatabase()

	db := config.GetDB()

	// Seed demo data
	config.SeedDemoData()

	userRepo := repositories.NewUserRepository(db)
	transactionRepo := repositories.NewTransactionRepository(db)
	pocketRepo := repositories.NewPocketRepository(db)
	historyRepo := repositories.NewHistoryRepository(db)

	visionService, err := services.NewVisionService()
	if err != nil {
		log.Fatal("Vision service initialization failed:", err)
	}

	authController := controllers.NewAuthController(userRepo, historyRepo)
	transactionController := controllers.NewTransactionController(transactionRepo, pocketRepo, userRepo, visionService)
	pocketController := controllers.NewPocketController(pocketRepo, userRepo, historyRepo)
	historyController := controllers.NewHistoryController(historyRepo)

	router := gin.Default()

	router.Use(middlewares.CORSMiddleware())

	api := router.Group("/api")
	{
		auth := api.Group("/auth")
		{
			auth.POST("/register", authController.Register)
			auth.POST("/login", authController.Login)
			auth.GET("/profile", middlewares.AuthMiddleware(), authController.GetProfile)
			auth.PUT("/profile", middlewares.AuthMiddleware(), authController.UpdateProfile)
			auth.PUT("/salary", middlewares.AuthMiddleware(), authController.UpdateSalary)
		}

		transactions := api.Group("/transactions", middlewares.AuthMiddleware())
		{
			transactions.POST("/scan", transactionController.ScanTransaction)
			transactions.POST("", transactionController.CreateTransaction)
			transactions.GET("", transactionController.GetTransactions)
			transactions.GET("/:id", transactionController.GetTransaction)
			transactions.PUT("/:id", transactionController.UpdateTransaction)
			transactions.DELETE("/:id", transactionController.DeleteTransaction)
			transactions.GET("/recap", transactionController.GetRecap)
		}

		pockets := api.Group("/pockets", middlewares.AuthMiddleware())
		{
			pockets.POST("", pocketController.CreatePocket)
			pockets.GET("", pocketController.GetPockets)
			pockets.GET("/:id", pocketController.GetPocket)
			pockets.PUT("/:id", pocketController.UpdatePocket)
			pockets.DELETE("/:id", pocketController.DeletePocket)
			pockets.POST("/allocate", pocketController.AllocateSalary)
		}

		history := api.Group("/history", middlewares.AuthMiddleware())
		{
			history.GET("/salary", historyController.ListSalary)
			history.GET("/allocation", historyController.ListAllocation)
		}
	}

	router.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "OK", "message": "Tracking Duit API is running"})
	})

	log.Printf("Server starting on port %s", config.GetPort())
	if err := router.Run(config.GetPort()); err != nil {
		log.Fatal("Failed to start server:", err)
	}
}
