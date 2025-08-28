package repositories

import (
	"time"
	"tracking-duit-backend/models"

	"gorm.io/gorm"
)

type TransactionRepository struct {
	db *gorm.DB
}

func NewTransactionRepository(db *gorm.DB) *TransactionRepository {
	return &TransactionRepository{db: db}
}

func (r *TransactionRepository) Create(transaction *models.Transaction) error {
	return r.db.Create(transaction).Error
}

func (r *TransactionRepository) GetByUserID(userID uint, limit, offset int) ([]models.Transaction, error) {
	var transactions []models.Transaction
	err := r.db.Where("user_id = ?", userID).
		Preload("Pocket").
		Order("date DESC, created_at DESC").
		Limit(limit).
		Offset(offset).
		Find(&transactions).Error
	return transactions, err
}

func (r *TransactionRepository) GetByFilters(userID uint, limit, offset int, startDate, endDate *time.Time, category string, typeFilter string) ([]models.Transaction, error) {
	var transactions []models.Transaction
	query := r.db.Where("user_id = ?", userID).Preload("Pocket").Order("date DESC, created_at DESC")
	if startDate != nil && endDate != nil {
		query = query.Where("date BETWEEN ? AND ?", *startDate, *endDate)
	}
	if category != "" {
		query = query.Where("category = ?", category)
	}
	if typeFilter != "" {
		query = query.Where("type = ?", typeFilter)
	}
	err := query.Limit(limit).Offset(offset).Find(&transactions).Error
	return transactions, err
}

func (r *TransactionRepository) GetByID(id, userID uint) (*models.Transaction, error) {
	var transaction models.Transaction
	err := r.db.Where("id = ? AND user_id = ?", id, userID).
		Preload("Pocket").
		First(&transaction).Error
	if err != nil {
		return nil, err
	}
	return &transaction, nil
}

func (r *TransactionRepository) Update(transaction *models.Transaction) error {
	return r.db.Save(transaction).Error
}

func (r *TransactionRepository) Delete(id, userID uint) error {
	return r.db.Where("id = ? AND user_id = ?", id, userID).Delete(&models.Transaction{}).Error
}

func (r *TransactionRepository) GetSummaryByUserID(userID uint) (map[string]interface{}, error) {
	var totalIncome, totalExpense float64

	r.db.Model(&models.Transaction{}).
		Where("user_id = ? AND type = ?", userID, models.Income).
		Select("COALESCE(SUM(amount), 0)").
		Scan(&totalIncome)

	r.db.Model(&models.Transaction{}).
		Where("user_id = ? AND type = ?", userID, models.Expense).
		Select("COALESCE(SUM(amount), 0)").
		Scan(&totalExpense)

	return map[string]interface{}{
		"total_income":  totalIncome,
		"total_expense": totalExpense,
		"balance":       totalIncome - totalExpense,
	}, nil
}

func (r *TransactionRepository) GetMonthlyData(userID uint, months int) ([]models.MonthlyData, error) {
	var results []models.MonthlyData

	query := `
		SELECT 
			DATE_FORMAT(date, '%Y-%m') as month,
			COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) as income,
			COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) as expense,
			COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE -amount END), 0) as balance
		FROM transactions 
		WHERE user_id = ? AND date >= DATE_SUB(NOW(), INTERVAL ? MONTH)
		GROUP BY DATE_FORMAT(date, '%Y-%m')
		ORDER BY month DESC
	`

	err := r.db.Raw(query, userID, months).Scan(&results).Error
	return results, err
}

func (r *TransactionRepository) GetCategorySummary(userID uint) (map[string]models.CategorySummary, error) {
	var results []struct {
		Category    string  `json:"category"`
		TotalAmount float64 `json:"total_amount"`
		Count       int     `json:"count"`
	}

	err := r.db.Model(&models.Transaction{}).
		Select("category, SUM(amount) as total_amount, COUNT(*) as count").
		Where("user_id = ? AND type = ?", userID, models.Expense).
		Group("category").
		Scan(&results).Error

	if err != nil {
		return nil, err
	}

	summary := make(map[string]models.CategorySummary)
	for _, result := range results {
		summary[result.Category] = models.CategorySummary{
			TotalAmount: result.TotalAmount,
			Count:       result.Count,
		}
	}

	return summary, nil
}

func (r *TransactionRepository) GetByDateRange(userID uint, startDate, endDate time.Time) ([]models.Transaction, error) {
	var transactions []models.Transaction
	err := r.db.Where("user_id = ? AND date BETWEEN ? AND ?", userID, startDate, endDate).
		Preload("Pocket").
		Order("date DESC, created_at DESC").
		Find(&transactions).Error
	return transactions, err
}
