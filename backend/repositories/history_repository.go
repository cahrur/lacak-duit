package repositories

import (
	"encoding/json"
	"tracking-duit-backend/models"

	"gorm.io/gorm"
)

type HistoryRepository struct {
	db *gorm.DB
}

func NewHistoryRepository(db *gorm.DB) *HistoryRepository {
	return &HistoryRepository{db: db}
}

func (r *HistoryRepository) CreateSalaryHistory(userID uint, oldSalary, newSalary float64) error {
	rec := models.SalaryHistory{UserID: userID, OldSalary: oldSalary, NewSalary: newSalary}
	return r.db.Create(&rec).Error
}

func (r *HistoryRepository) ListSalaryHistory(userID uint, limit, offset int) ([]models.SalaryHistory, error) {
	var rows []models.SalaryHistory
	err := r.db.Where("user_id = ?", userID).Order("created_at DESC").Limit(limit).Offset(offset).Find(&rows).Error
	return rows, err
}

func (r *HistoryRepository) CreateAllocationHistory(userID uint, salaryAmount float64, allocation map[string]float64) error {
	b, _ := json.Marshal(allocation)
	rec := models.AllocationHistory{UserID: userID, SalaryAmount: salaryAmount, Details: string(b)}
	return r.db.Create(&rec).Error
}

func (r *HistoryRepository) ListAllocationHistory(userID uint, limit, offset int) ([]models.AllocationHistory, error) {
	var rows []models.AllocationHistory
	err := r.db.Where("user_id = ?", userID).Order("created_at DESC").Limit(limit).Offset(offset).Find(&rows).Error
	return rows, err
}
