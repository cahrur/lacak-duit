package repositories

import (
	"tracking-duit-backend/models"

	"gorm.io/gorm"
)

type PocketRepository struct {
	db *gorm.DB
}

func NewPocketRepository(db *gorm.DB) *PocketRepository {
	return &PocketRepository{db: db}
}

func (r *PocketRepository) Create(pocket *models.Pocket) error {
	return r.db.Create(pocket).Error
}

func (r *PocketRepository) GetByUserID(userID uint) ([]models.Pocket, error) {
	var pockets []models.Pocket
	err := r.db.Where("user_id = ? AND is_active = ?", userID, true).
		Order("created_at ASC").
		Find(&pockets).Error
	return pockets, err
}

func (r *PocketRepository) GetByID(id, userID uint) (*models.Pocket, error) {
	var pocket models.Pocket
	err := r.db.Where("id = ? AND user_id = ?", id, userID).First(&pocket).Error
	if err != nil {
		return nil, err
	}
	return &pocket, nil
}

func (r *PocketRepository) Update(pocket *models.Pocket) error {
	return r.db.Save(pocket).Error
}

func (r *PocketRepository) Delete(id, userID uint) error {
	return r.db.Model(&models.Pocket{}).
		Where("id = ? AND user_id = ?", id, userID).
		Update("is_active", false).Error
}

func (r *PocketRepository) GetTotalPercentage(userID uint) (float64, error) {
	var total float64
	err := r.db.Model(&models.Pocket{}).
		Where("user_id = ? AND is_active = ?", userID, true).
		Select("COALESCE(SUM(percentage), 0)").
		Scan(&total).Error
	return total, err
}

func (r *PocketRepository) UpdateBalances(userID uint, salaryAmount float64) error {
	pockets, err := r.GetByUserID(userID)
	if err != nil {
		return err
	}

	for _, pocket := range pockets {
		allocation := salaryAmount * (pocket.Percentage / 100)
		pocket.Balance += allocation
		if err := r.Update(&pocket); err != nil {
			return err
		}
	}

	return nil
}

// AdjustBalance increments pocket balance by delta (can be negative)
func (r *PocketRepository) AdjustBalance(pocketID, userID uint, delta float64) error {
	var pocket models.Pocket
	if err := r.db.Where("id = ? AND user_id = ? AND is_active = ?", pocketID, userID, true).
		First(&pocket).Error; err != nil {
		return err
	}
	pocket.Balance += delta
	return r.db.Save(&pocket).Error
}
