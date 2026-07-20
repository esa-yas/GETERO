# Getero infrastructure — Terraform stub (AWS EKS)
#
# Educational skeleton only. Do not apply without reviewing costs, IAM, and
# networking. Replace placeholders before any real cluster creation.
#
# Suggested modules (not wired here):
# - VPC + private subnets for EKS nodes
# - EKS control plane + managed node groups
# - RDS PostgreSQL 16 + ElastiCache Redis 7
# - ECR repositories for api / web / ai images
# - ALB Ingress Controller + ExternalDNS
# - Secrets Manager / SSM for JWT_SECRET, DATABASE_URL, OPENAI_API_KEY
#
# Example high-level flow:
#   1. terraform init
#   2. terraform plan -var="cluster_name=getero-prod"
#   3. terraform apply
#   4. aws eks update-kubeconfig --name getero-prod
#   5. kubectl apply -f ../k8s/

terraform {
  required_version = ">= 1.5.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }

  # backend "s3" {
  #   bucket = "getero-terraform-state"
  #   key    = "prod/eks.tfstate"
  #   region = "us-east-1"
  # }
}

provider "aws" {
  region = var.aws_region
}

variable "aws_region" {
  type        = string
  description = "AWS region for Getero EKS"
  default     = "us-east-1"
}

variable "cluster_name" {
  type        = string
  description = "EKS cluster name"
  default     = "getero"
}

# Placeholder resource block intentionally omitted.
# Students should add aws_eks_cluster / aws_eks_node_group (or a community module)
# and output the cluster endpoint + OIDC issuer for IRSA.

output "notes" {
  value = "Stub only — see comments in main.tf for AWS EKS wiring guidance."
}
