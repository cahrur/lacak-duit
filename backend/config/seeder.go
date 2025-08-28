package config

import (
	"log"
	"tracking-duit-backend/models"
	"tracking-duit-backend/repositories"

	"golang.org/x/crypto/bcrypt"
)

func SeedDemoData() {
	userRepo := repositories.NewUserRepository(DB)
	pocketRepo := repositories.NewPocketRepository(DB)

	// Check if demo user already exists
	existingUser, _ := userRepo.GetByEmail("demo@admin.com")
	if existingUser != nil {
		log.Println("Demo user already exists, checking pockets...")

		// Check if demo pockets exist
		pockets, _ := pocketRepo.GetByUserID(existingUser.ID)
		if len(pockets) == 0 {
			// Create demo pockets
			demoPockets := []models.Pocket{
				{
					UserID:     existingUser.ID,
					Name:       "Kebutuhan Pokok",
					Percentage: 40,
					Balance:    2000000,
					IsActive:   true,
				},
				{
					UserID:     existingUser.ID,
					Name:       "Transportasi",
					Percentage: 20,
					Balance:    1000000,
					IsActive:   true,
				},
				{
					UserID:     existingUser.ID,
					Name:       "Hiburan",
					Percentage: 15,
					Balance:    750000,
					IsActive:   true,
				},
				{
					UserID:     existingUser.ID,
					Name:       "Tabungan",
					Percentage: 25,
					Balance:    1250000,
					IsActive:   true,
				},
			}

			for _, pocket := range demoPockets {
				if err := pocketRepo.Create(&pocket); err != nil {
					log.Printf("Failed to create demo pocket %s: %v", pocket.Name, err)
				}
			}
			log.Println("Demo pockets created successfully!")
		}
		return
	}

	// Create demo user
	hashedPassword, err := bcrypt.GenerateFromPassword([]byte("demo123"), bcrypt.DefaultCost)
	if err != nil {
		log.Printf("Failed to hash demo password: %v", err)
		return
	}

	demoUser := &models.User{
		Email:    "demo@admin.com",
		Password: string(hashedPassword),
		Name:     "Demo User",
		Salary:   5000000, // 5 juta rupiah
	}

	if err := userRepo.Create(demoUser); err != nil {
		log.Printf("Failed to create demo user: %v", err)
		return
	}

	// Create demo pockets
	demoPockets := []models.Pocket{
		{
			UserID:     demoUser.ID,
			Name:       "Kebutuhan Pokok",
			Percentage: 40,
			Balance:    2000000,
			IsActive:   true,
		},
		{
			UserID:     demoUser.ID,
			Name:       "Transportasi",
			Percentage: 20,
			Balance:    1000000,
			IsActive:   true,
		},
		{
			UserID:     demoUser.ID,
			Name:       "Hiburan",
			Percentage: 15,
			Balance:    750000,
			IsActive:   true,
		},
		{
			UserID:     demoUser.ID,
			Name:       "Tabungan",
			Percentage: 25,
			Balance:    1250000,
			IsActive:   true,
		},
	}

	for _, pocket := range demoPockets {
		if err := pocketRepo.Create(&pocket); err != nil {
			log.Printf("Failed to create demo pocket %s: %v", pocket.Name, err)
		}
	}

	log.Println("Demo user and pockets created successfully!")
	log.Println("Email: demo@admin.com")
	log.Println("Password: demo123")
}
