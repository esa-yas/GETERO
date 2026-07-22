variable "project" {
  description = "Project name prefix for all resources"
  type        = string
  default     = "getero"
}

variable "environment" {
  description = "Deployment environment (staging|production)"
  type        = string
  default     = "staging"

  validation {
    condition     = contains(["staging", "production"], var.environment)
    error_message = "environment must be staging or production."
  }
}

variable "region" {
  description = "Cloud region"
  type        = string
  default     = "us-east-1"
}

variable "vpc_cidr" {
  description = "CIDR block for the VPC"
  type        = string
  default     = "10.42.0.0/16"
}

variable "eks_node_instance_types" {
  description = "Instance types for the EKS managed node group"
  type        = list(string)
  default     = ["m6i.large"]
}

variable "eks_node_desired_size" {
  description = "Desired node count"
  type        = number
  default     = 3
}

variable "eks_node_min_size" {
  description = "Minimum node count"
  type        = number
  default     = 3
}

variable "eks_node_max_size" {
  description = "Maximum node count"
  type        = number
  default     = 10
}

variable "db_instance_class" {
  description = "RDS instance class for PostgreSQL"
  type        = string
  default     = "db.r6g.large"
}

variable "db_allocated_storage" {
  description = "RDS allocated storage in GB"
  type        = number
  default     = 100
}

variable "redis_node_type" {
  description = "ElastiCache node type"
  type        = string
  default     = "cache.r6g.large"
}

variable "tags" {
  description = "Common resource tags"
  type        = map(string)
  default = {
    ManagedBy = "terraform"
    Project   = "getero"
  }
}
