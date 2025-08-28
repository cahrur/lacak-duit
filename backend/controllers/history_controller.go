package controllers

import (
	"net/http"
	"strconv"
	"tracking-duit-backend/repositories"

	"github.com/gin-gonic/gin"
)

type HistoryController struct {
	historyRepo *repositories.HistoryRepository
}

func NewHistoryController(historyRepo *repositories.HistoryRepository) *HistoryController {
	return &HistoryController{historyRepo: historyRepo}
}

func (hc *HistoryController) ListSalary(c *gin.Context) {
	userID := c.GetUint("userID")
	limitStr := c.DefaultQuery("limit", "20")
	offsetStr := c.DefaultQuery("offset", "0")
	limit, _ := strconv.Atoi(limitStr)
	offset, _ := strconv.Atoi(offsetStr)

	rows, err := hc.historyRepo.ListSalaryHistory(userID, limit, offset)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch salary history"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"items": rows})
}

func (hc *HistoryController) ListAllocation(c *gin.Context) {
	userID := c.GetUint("userID")
	limitStr := c.DefaultQuery("limit", "20")
	offsetStr := c.DefaultQuery("offset", "0")
	limit, _ := strconv.Atoi(limitStr)
	offset, _ := strconv.Atoi(offsetStr)

	rows, err := hc.historyRepo.ListAllocationHistory(userID, limit, offset)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch allocation history"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"items": rows})
}
