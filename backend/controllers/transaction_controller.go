package controllers

import (
	"net/http"
	"strconv"
	"time"
	"tracking-duit-backend/models"
	"tracking-duit-backend/repositories"
	"tracking-duit-backend/services"

	"github.com/gin-gonic/gin"
)

type TransactionController struct {
	transactionRepo *repositories.TransactionRepository
	pocketRepo      *repositories.PocketRepository
	userRepo        *repositories.UserRepository
	visionService   *services.VisionService
}

func NewTransactionController(
	transactionRepo *repositories.TransactionRepository,
	pocketRepo *repositories.PocketRepository,
	userRepo *repositories.UserRepository,
	visionService *services.VisionService,
) *TransactionController {
	return &TransactionController{
		transactionRepo: transactionRepo,
		pocketRepo:      pocketRepo,
		userRepo:        userRepo,
		visionService:   visionService,
	}
}

func (tc *TransactionController) ScanTransaction(c *gin.Context) {
	var req struct {
		ImageData string `json:"imageData" binding:"required"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid request body: " + err.Error()})
		return
	}

	if req.ImageData == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "imageData is required"})
		return
	}

	scanResult, err := tc.visionService.ExtractTransactionData(req.ImageData)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to process image: " + err.Error()})
		return
	}

	c.JSON(http.StatusOK, scanResult)
}

func (tc *TransactionController) CreateTransaction(c *gin.Context) {
	var req models.TransactionRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	userID := c.GetUint("userID")

	// Parse date string to time.Time
	var transactionDate time.Time
	var err error
	if req.Date != "" {
		transactionDate, err = time.Parse("2006-01-02", req.Date)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid date format. Use YYYY-MM-DD"})
			return
		}
	} else {
		transactionDate = time.Now()
	}

	transaction := models.Transaction{
		UserID:      userID,
		PocketID:    req.PocketID,
		Type:        req.Type,
		Amount:      req.Amount,
		Description: req.Description,
		Category:    req.Category,
		Date:        transactionDate,
	}

	if err := tc.transactionRepo.Create(&transaction); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create transaction"})
		return
	}

	// Adjust pocket balance if pocket is specified
	if transaction.PocketID != nil {
		var delta float64
		if transaction.Type == models.Expense {
			delta = -transaction.Amount
		} else {
			delta = transaction.Amount
		}
		if err := tc.pocketRepo.AdjustBalance(*transaction.PocketID, userID, delta); err != nil {
			// rollback transaction create if pocket update fails
			// best-effort: attempt to delete created transaction
			_ = tc.transactionRepo.Delete(transaction.ID, userID)
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to adjust pocket balance"})
			return
		}
	}

	c.JSON(http.StatusCreated, gin.H{
		"message":     "Transaction created successfully",
		"transaction": transaction,
	})
}

func (tc *TransactionController) GetTransactions(c *gin.Context) {
	userID := c.GetUint("userID")

	// Get limit and offset from query parameters
	limitStr := c.DefaultQuery("limit", "10")
	offsetStr := c.DefaultQuery("offset", "0")

	limit, err := strconv.Atoi(limitStr)
	if err != nil || limit <= 0 {
		limit = 10
	}

	offset, err := strconv.Atoi(offsetStr)
	if err != nil || offset < 0 {
		offset = 0
	}

	// Optional filters
	startDateStr := c.Query("start_date")
	endDateStr := c.Query("end_date")
	category := c.Query("category")
	typeFilter := c.Query("type")

	var startDatePtr, endDatePtr *time.Time
	if startDateStr != "" && endDateStr != "" {
		sd, err1 := time.Parse("2006-01-02", startDateStr)
		ed, err2 := time.Parse("2006-01-02", endDateStr)
		if err1 == nil && err2 == nil {
			// include entire end day
			ed = ed.Add(24 * time.Hour).Add(-time.Nanosecond)
			startDatePtr = &sd
			endDatePtr = &ed
		}
	}

	var transactions []models.Transaction
	if startDatePtr != nil || category != "" || typeFilter != "" {
		transactions, err = tc.transactionRepo.GetByFilters(userID, limit, offset, startDatePtr, endDatePtr, category, typeFilter)
	} else {
		transactions, err = tc.transactionRepo.GetByUserID(userID, limit, offset)
	}
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch transactions"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"transactions": transactions,
	})
}

func (tc *TransactionController) GetTransaction(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid transaction ID"})
		return
	}

	userID := c.GetUint("userID")
	transaction, err := tc.transactionRepo.GetByID(uint(id), userID)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Transaction not found"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"transaction": transaction,
	})
}

func (tc *TransactionController) UpdateTransaction(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid transaction ID"})
		return
	}

	var req models.TransactionRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	userID := c.GetUint("userID")

	// Parse date string to time.Time
	var transactionDate time.Time
	if req.Date != "" {
		transactionDate, err = time.Parse("2006-01-02", req.Date)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid date format. Use YYYY-MM-DD"})
			return
		}
	} else {
		transactionDate = time.Now()
	}

	transaction := models.Transaction{
		ID:          uint(id),
		UserID:      userID,
		PocketID:    req.PocketID,
		Type:        req.Type,
		Amount:      req.Amount,
		Description: req.Description,
		Category:    req.Category,
		Date:        transactionDate,
	}

	// Fetch existing transaction to compute delta
	existing, err := tc.transactionRepo.GetByID(uint(id), userID)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Transaction not found"})
		return
	}

	if err := tc.transactionRepo.Update(&transaction); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update transaction"})
		return
	}

	// Adjust pocket balances based on differences
	// Revert old pocket impact
	if existing.PocketID != nil {
		var oldDelta float64
		if existing.Type == models.Expense {
			oldDelta = existing.Amount
		} else {
			oldDelta = -existing.Amount
		}
		_ = tc.pocketRepo.AdjustBalance(*existing.PocketID, userID, oldDelta)
	}
	// Apply new pocket impact
	if transaction.PocketID != nil {
		var newDelta float64
		if transaction.Type == models.Expense {
			newDelta = -transaction.Amount
		} else {
			newDelta = transaction.Amount
		}
		_ = tc.pocketRepo.AdjustBalance(*transaction.PocketID, userID, newDelta)
	}

	c.JSON(http.StatusOK, gin.H{
		"message":     "Transaction updated successfully",
		"transaction": transaction,
	})
}

func (tc *TransactionController) DeleteTransaction(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid transaction ID"})
		return
	}

	userID := c.GetUint("userID")

	// Fetch existing to revert pocket balance
	existing, err := tc.transactionRepo.GetByID(uint(id), userID)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Transaction not found"})
		return
	}

	if err := tc.transactionRepo.Delete(uint(id), userID); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete transaction"})
		return
	}

	// Revert pocket impact
	if existing.PocketID != nil {
		var delta float64
		if existing.Type == models.Expense {
			delta = existing.Amount
		} else {
			delta = -existing.Amount
		}
		_ = tc.pocketRepo.AdjustBalance(*existing.PocketID, userID, delta)
	}

	c.JSON(http.StatusOK, gin.H{"message": "Transaction deleted successfully"})
}

func (tc *TransactionController) GetRecap(c *gin.Context) {
	userID := c.GetUint("userID")

	// Get summary data
	summary, err := tc.transactionRepo.GetSummaryByUserID(userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch summary"})
		return
	}

	// Get monthly data
	monthlyData, err := tc.transactionRepo.GetMonthlyData(userID, 6)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch monthly data"})
		return
	}

	// Get category summary
	categorySummary, err := tc.transactionRepo.GetCategorySummary(userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch category summary"})
		return
	}

	// Get pocket balances
	pockets, err := tc.pocketRepo.GetByUserID(userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch pockets"})
		return
	}

	var pocketBalances []models.PocketBalance
	for _, pocket := range pockets {
		pocketBalances = append(pocketBalances, models.PocketBalance{
			PocketID:   pocket.ID,
			PocketName: pocket.Name,
			Balance:    pocket.Balance,
			Percentage: pocket.Percentage,
		})
	}

	// Safe type assertion for summary values
	totalIncome, ok1 := summary["total_income"].(float64)
	if !ok1 {
		totalIncome = 0
	}

	totalExpense, ok2 := summary["total_expense"].(float64)
	if !ok2 {
		totalExpense = 0
	}

	balance, ok3 := summary["balance"].(float64)
	if !ok3 {
		balance = 0
	}

	// Include user's salary in income and balance
	user, err := tc.userRepo.GetByID(userID)
	if err == nil {
		totalIncome += user.Salary
		balance += user.Salary
	}

	recap := models.RecapResponse{
		TotalIncome:     totalIncome,
		TotalExpense:    totalExpense,
		Balance:         balance,
		PocketBalances:  pocketBalances,
		CategorySummary: categorySummary,
		MonthlyData:     monthlyData,
	}

	c.JSON(http.StatusOK, recap)
}
