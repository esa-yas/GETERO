output "cluster_name" {
  description = "EKS cluster name"
  value       = "${var.project}-${var.environment}"
}

output "region" {
  description = "Deployment region"
  value       = var.region
}

output "vpc_cidr" {
  description = "VPC CIDR block"
  value       = var.vpc_cidr
}

# NOTE: These outputs are illustrative for the educational infrastructure module.
# In a live deployment they would reference actual resource attributes, e.g.:
#   value = module.eks.cluster_endpoint
output "notes" {
  description = "Deployment notes"
  value       = "See docs/runbooks/deploy.md for the full apply procedure."
}
