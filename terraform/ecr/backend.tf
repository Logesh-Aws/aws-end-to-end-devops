terraform {
  backend "s3" {
    bucket              = "employiq-tfstate-392138366190-ap-south-1"
    key                 = "ecr/terraform.tfstate"
    region              = "ap-south-1"
    profile             = "employiq-admin"
    encrypt             = true
    use_lockfile        = true
    allowed_account_ids = ["392138366190"]
  }
}
