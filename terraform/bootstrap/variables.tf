
variable "project_name" {
  description = "Project name used for AWS resource naming"
  type        = string
  default     = "employiq"

  validation {
    condition     = can(regex("^[a-z0-9-]+$", var.project_name))
    error_message = "Project name must contain only lowercase letters, numbers and hyphens."
  }
}

variable "aws_region" {
  description = "AWS region for Terraform state infrastructure"
  type        = string
  default     = "ap-south-1"
}

variable "aws_profile" {
  description = "AWS CLI profile used for Terraform provisioning"
  type        = string
  default     = "employiq-admin"
}
