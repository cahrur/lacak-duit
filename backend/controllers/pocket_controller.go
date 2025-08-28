package controllers

import (
	"net/http"
	"strconv"
	"tracking-duit-backend/models"
	"tracking-duit-backend/repositories"

	"github.com/gin-gonic/gin"
)

type PocketController struct {
	pocketRepo  *repositories.PocketRepository
	userRepo    *repositories.UserRepository
	historyRepo *repositories.HistoryRepository
}

func NewPocketController(pocketRepo *repositories.PocketRepository, userRepo *repositories.UserRepository, historyRepo *repositories.HistoryRepository) *PocketController {
	return &PocketController{
		pocketRepo:  pocketRepo,
		userRepo:    userRepo,
		historyRepo: historyRepo,
	}
}

func (pc *PocketController) CreatePocket(c *gin.Context) {
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	var req models.PocketRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	totalPercentage, err := pc.pocketRepo.GetTotalPercentage(userID.(uint))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to calculate total percentage"})
		return
	}

	if totalPercentage+req.Percentage > 100 {
		c.JSON(http.StatusBadRequest, gin.H{
			"error":         "Total percentage cannot exceed 100%",
			"current_total": totalPercentage,
			"remaining":     100 - totalPercentage,
		})
		return
	}

	pocket := &models.Pocket{
		UserID:     userID.(uint),
		Name:       req.Name,
		Percentage: req.Percentage,
		Balance:    0,
		IsActive:   true,
	}

	if err := pc.pocketRepo.Create(pocket); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create pocket"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"message": "Pocket created successfully",
		"pocket":  pocket,
	})
}

func (pc *PocketController) GetPockets(c *gin.Context) {
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	pockets, err := pc.pocketRepo.GetByUserID(userID.(uint))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to retrieve pockets"})
		return
	}

	totalPercentage, _ := pc.pocketRepo.GetTotalPercentage(userID.(uint))

	c.JSON(http.StatusOK, gin.H{
		"pockets":          pockets,
		"total_percentage": totalPercentage,
		"remaining":        100 - totalPercentage,
	})
}

func (pc *PocketController) GetPocket(c *gin.Context) {
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	idStr := c.Param("id")
	id, err := strconv.ParseUint(idStr, 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid pocket ID"})
		return
	}

	pocket, err := pc.pocketRepo.GetByID(uint(id), userID.(uint))
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Pocket not found"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"pocket": pocket})
}

func (pc *PocketController) UpdatePocket(c *gin.Context) {
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	idStr := c.Param("id")
	id, err := strconv.ParseUint(idStr, 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid pocket ID"})
		return
	}

	pocket, err := pc.pocketRepo.GetByID(uint(id), userID.(uint))
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Pocket not found"})
		return
	}

	var req models.PocketRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	totalPercentage, err := pc.pocketRepo.GetTotalPercentage(userID.(uint))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to calculate total percentage"})
		return
	}

	adjustedTotal := totalPercentage - pocket.Percentage + req.Percentage
	if adjustedTotal > 100 {
		c.JSON(http.StatusBadRequest, gin.H{
			"error":         "Total percentage cannot exceed 100%",
			"current_total": totalPercentage,
			"remaining":     100 - (totalPercentage - pocket.Percentage),
		})
		return
	}

	pocket.Name = req.Name
	pocket.Percentage = req.Percentage

	if err := pc.pocketRepo.Update(pocket); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update pocket"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "Pocket updated successfully",
		"pocket":  pocket,
	})
}

func (pc *PocketController) DeletePocket(c *gin.Context) {
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	idStr := c.Param("id")
	id, err := strconv.ParseUint(idStr, 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid pocket ID"})
		return
	}

	if err := pc.pocketRepo.Delete(uint(id), userID.(uint)); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete pocket"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Pocket deleted successfully"})
}

func (pc *PocketController) AllocateSalary(c *gin.Context) {
	userID, exists := c.Get("userID")
	if !exists {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "User not authenticated"})
		return
	}

	user, err := pc.userRepo.GetByID(userID.(uint))
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
		return
	}

	if user.Salary <= 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Please set your salary first"})
		return
	}

	if err := pc.pocketRepo.UpdateBalances(userID.(uint), user.Salary); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to allocate salary to pockets"})
		return
	}

	// Build allocation details for history
	pockets, err := pc.pocketRepo.GetByUserID(userID.(uint))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to retrieve updated pockets"})
		return
	}
	alloc := map[string]float64{}
	for _, p := range pockets {
		alloc[p.Name] = user.Salary * (p.Percentage / 100)
	}
	_ = pc.historyRepo.CreateAllocationHistory(userID.(uint), user.Salary, alloc)

	c.JSON(http.StatusOK, gin.H{
		"message": "Salary allocated successfully",
		"salary":  user.Salary,
		"pockets": pockets,
	})
}
