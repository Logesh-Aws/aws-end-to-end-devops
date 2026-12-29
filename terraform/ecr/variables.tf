variable "aws_region" {
  description = "AWS deployment region"
  type        = string
  default     = "ap-south-1"
}

variable "aws_profile" {
  description = "AWS CLI profile"
  type        = string
  default     = "employiq-admin"
}

variable "name_prefix" {
  description = "ECR repository name prefix"
  type        = string
  default     = "employiq"
}

variable "environment" {
  description = "Deployment environment"
  type        = string
  default     = "dev"
}
