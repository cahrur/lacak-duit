package models

import (
	"time"

	"gorm.io/gorm"
)

type User struct {
	ID        uint           `json:"id" gorm:"primaryKey"`
	Email     string         `json:"email" gorm:"unique;not null"`
	Password  string         `json:"-" gorm:"not null"`
	Name      string         `json:"name" gorm:"not null"`
	Salary    float64        `json:"salary" gorm:"default:0"`
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `json:"-" gorm:"index"`
}

type Pocket struct {
	ID         uint           `json:"id" gorm:"primaryKey"`
	UserID     uint           `json:"user_id" gorm:"not null"`
	Name       string         `json:"name" gorm:"not null"`
	Percentage float64        `json:"percentage" gorm:"not null"`
	Balance    float64        `json:"balance" gorm:"default:0"`
	IsActive   bool           `json:"is_active" gorm:"default:true"`
	CreatedAt  time.Time      `json:"created_at"`
	UpdatedAt  time.Time      `json:"updated_at"`
	DeletedAt  gorm.DeletedAt `json:"-" gorm:"index"`
	User       User           `json:"user" gorm:"foreignKey:UserID"`
}

type TransactionType string

const (
	Income  TransactionType = "income"
	Expense TransactionType = "expense"
)

type Transaction struct {
	ID          uint            `json:"id" gorm:"primaryKey"`
	UserID      uint            `json:"user_id" gorm:"not null"`
	PocketID    *uint           `json:"pocket_id"`
	Type        TransactionType `json:"type" gorm:"not null"`
	Amount      float64         `json:"amount" gorm:"not null"`
	Description string          `json:"description"`
	Category    string          `json:"category"`
	Date        time.Time       `json:"date" gorm:"not null"`
	IsScanned   bool            `json:"is_scanned" gorm:"default:false"`
	ScanData    string          `json:"scan_data,omitempty"`
	CreatedAt   time.Time       `json:"created_at"`
	UpdatedAt   time.Time       `json:"updated_at"`
	DeletedAt   gorm.DeletedAt  `json:"-" gorm:"index"`
	User        User            `json:"user" gorm:"foreignKey:UserID"`
	Pocket      *Pocket         `json:"pocket,omitempty" gorm:"foreignKey:PocketID"`
}

type ScanRequest struct {
	ImageData string `json:"image_data" binding:"required"`
}

type ScanResponse struct {
	Amount      float64 `json:"amount"`
	Description string  `json:"description"`
	Category    string  `json:"category"`
	Date        string  `json:"date"`
}

type LoginRequest struct {
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required"`
}

type RegisterRequest struct {
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required,min=6"`
	Name     string `json:"name" binding:"required"`
}

type AuthResponse struct {
	Token string `json:"token"`
	User  User   `json:"user"`
}

type TransactionRequest struct {
	Type        TransactionType `json:"type" binding:"required"`
	Amount      float64         `json:"amount" binding:"required,gt=0"`
	Description string          `json:"description"`
	Category    string          `json:"category"`
	Date        string          `json:"date"`
	PocketID    *uint           `json:"pocket_id"`
}

type PocketRequest struct {
	Name       string  `json:"name" binding:"required"`
	Percentage float64 `json:"percentage" binding:"required,min=0,max=100"`
}

type SalaryRequest struct {
	Salary float64 `json:"salary" binding:"required,gt=0"`
}

type ProfileRequest struct {
	Name   string  `json:"name" binding:"required"`
	Salary float64 `json:"salary" binding:"required,gt=0"`
}

type RecapResponse struct {
	TotalIncome     float64                    `json:"total_income"`
	TotalExpense    float64                    `json:"total_expense"`
	Balance         float64                    `json:"balance"`
	PocketBalances  []PocketBalance            `json:"pocket_balances"`
	CategorySummary map[string]CategorySummary `json:"category_summary"`
	MonthlyData     []MonthlyData              `json:"monthly_data"`
}

type PocketBalance struct {
	PocketID   uint    `json:"pocket_id"`
	PocketName string  `json:"pocket_name"`
	Balance    float64 `json:"balance"`
	Percentage float64 `json:"percentage"`
}

type CategorySummary struct {
	TotalAmount float64 `json:"total_amount"`
	Count       int     `json:"count"`
}

type MonthlyData struct {
	Month   string  `json:"month"`
	Income  float64 `json:"income"`
	Expense float64 `json:"expense"`
	Balance float64 `json:"balance"`
}

// History models
type SalaryHistory struct {
	ID        uint           `json:"id" gorm:"primaryKey"`
	UserID    uint           `json:"user_id" gorm:"index;not null"`
	OldSalary float64        `json:"old_salary"`
	NewSalary float64        `json:"new_salary"`
	CreatedAt time.Time      `json:"created_at"`
	DeletedAt gorm.DeletedAt `json:"-" gorm:"index"`
}

type AllocationHistory struct {
	ID           uint           `json:"id" gorm:"primaryKey"`
	UserID       uint           `json:"user_id" gorm:"index;not null"`
	SalaryAmount float64        `json:"salary_amount"`
	Details      string         `json:"details"` // JSON string of pocket allocations
	CreatedAt    time.Time      `json:"created_at"`
	DeletedAt    gorm.DeletedAt `json:"-" gorm:"index"`
}
