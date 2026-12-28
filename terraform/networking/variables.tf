
variable "project_name" {
  description = "Project name"
  type        = string
  default     = "employiq"
}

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

variable "availability_zones" {
  description = "Two verified AWS Availability Zones"
  type        = list(string)

  default = [
    "ap-south-1a",
    "ap-south-1b"
  ]

  validation {
    condition = (
      length(var.availability_zones) == 2 &&
      length(distinct(var.availability_zones)) == 2
    )

    error_message = "Provide exactly two different Availability Zones."
  }
}

variable "vpc_cidr" {
  description = "EmployIQ VPC network CIDR"
  type        = string
  default     = "10.20.0.0/16"
}

variable "eks_cluster_name" {
  description = "EKS cluster name"
  type        = string
  default     = "employiq-eks-cluster"
}

variable "public_subnet_cidrs" {
  description = "Public subnet CIDRs"
  type        = list(string)

  default = [
    "10.20.32.0/24",
    "10.20.33.0/24"
  ]

  validation {
    condition     = length(var.public_subnet_cidrs) == 2
    error_message = "Exactly two public subnet CIDRs are required."
  }
}

variable "private_app_subnet_cidrs" {
  description = "Private application subnet CIDRs"
  type        = list(string)

  default = [
    "10.20.0.0/20",
    "10.20.16.0/20"
  ]

  validation {
    condition     = length(var.private_app_subnet_cidrs) == 2
    error_message = "Exactly two application subnet CIDRs are required."
  }
}

variable "database_subnet_cidrs" {
  description = "Private database subnet CIDRs"
  type        = list(string)

  default = [
    "10.20.40.0/24",
    "10.20.41.0/24"
  ]

  validation {
    condition     = length(var.database_subnet_cidrs) == 2
    error_message = "Exactly two database subnet CIDRs are required."
  }
}
