variable "aws_region" {
  type    = string
  default = "ap-south-1"
}

variable "aws_profile" {
  type    = string
  default = "employiq-admin"
}

variable "aws_account_id" {
  type    = string
  default = "392138366190"
}

variable "state_bucket" {
  type    = string
  default = "employiq-tfstate-392138366190-ap-south-1"
}

variable "cluster_name" {
  type    = string
  default = "employiq-eks-cluster"
}

variable "kubernetes_version" {
  type    = string
  default = "1.37"
}

variable "cluster_endpoint_public_access_cidrs" {
  description = "Public IPv4 CIDRs allowed to access the Kubernetes API."
  type        = list(string)

  validation {
    condition     = length(var.cluster_endpoint_public_access_cidrs) > 0
    error_message = "At least one trusted CIDR must be provided."
  }
}

variable "node_group_name" {
  type    = string
  default = "employiq-managed-nodes"
}

variable "node_instance_types" {
  type    = list(string)
  default = ["t3.medium"]
}

variable "node_desired_size" {
  type    = number
  default = 2
}

variable "node_min_size" {
  type    = number
  default = 2
}

variable "node_max_size" {
  type    = number
  default = 3
}

variable "node_disk_size" {
  type    = number
  default = 30
}
