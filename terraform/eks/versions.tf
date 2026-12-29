terraform {
  required_version = ">= 1.9.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }

    tls = {
      source  = "hashicorp/tls"
      version = "~> 4.0"
    }
  }

  backend "s3" {
    bucket              = "employiq-tfstate-392138366190-ap-south-1"
    key                 = "eks/terraform.tfstate"
    region              = "ap-south-1"
    profile             = "employiq-admin"
    encrypt             = true
    use_lockfile        = true
    allowed_account_ids = ["392138366190"]
  }
}

provider "aws" {
  region              = var.aws_region
  profile             = var.aws_profile
  allowed_account_ids = [var.aws_account_id]

  default_tags {
    tags = local.common_tags
  }
}
