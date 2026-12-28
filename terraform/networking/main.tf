
terraform {
  required_version = ">= 1.11.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}

provider "aws" {
  region              = var.aws_region
  profile             = var.aws_profile
  allowed_account_ids = ["392138366190"]

  default_tags {
    tags = {
      Project     = "EmployIQ"
      Environment = "Shared"
      ManagedBy   = "Terraform"
    }
  }
}

data "aws_availability_zones" "available" {
  state = "available"
}

locals {
  az_count = 2
}

# --------------------------------------------------
# 1. VPC
# --------------------------------------------------

resource "aws_vpc" "employiq" {
  cidr_block           = var.vpc_cidr
  enable_dns_support   = true
  enable_dns_hostnames = true
  instance_tenancy     = "default"

  lifecycle {
    precondition {
      condition = alltrue([
        for az in var.availability_zones :
        contains(data.aws_availability_zones.available.names, az)
      ])

      error_message = "Both selected Availability Zones must be available."
    }
  }

  tags = {
    Name = "${var.project_name}-vpc"
  }
}

# --------------------------------------------------
# 2. Internet Gateway
# --------------------------------------------------

resource "aws_internet_gateway" "employiq" {
  vpc_id = aws_vpc.employiq.id

  tags = {
    Name = "${var.project_name}-igw"
  }
}

# --------------------------------------------------
# 3. Public Subnets
# --------------------------------------------------

resource "aws_subnet" "public" {
  count = local.az_count

  vpc_id                  = aws_vpc.employiq.id
  cidr_block              = var.public_subnet_cidrs[count.index]
  availability_zone       = var.availability_zones[count.index]
  map_public_ip_on_launch = false

  tags = {
    Name = "${var.project_name}-public-${count.index + 1}"

    "kubernetes.io/cluster/${var.eks_cluster_name}" = "shared"
    "kubernetes.io/role/elb"                        = "1"
  }
}

# --------------------------------------------------
# 4. Private Application Subnets
# --------------------------------------------------

resource "aws_subnet" "private_app" {
  count = local.az_count

  vpc_id                  = aws_vpc.employiq.id
  cidr_block              = var.private_app_subnet_cidrs[count.index]
  availability_zone       = var.availability_zones[count.index]
  map_public_ip_on_launch = false

  tags = {
    Name = "${var.project_name}-private-app-${count.index + 1}"

    "kubernetes.io/cluster/${var.eks_cluster_name}" = "shared"
    "kubernetes.io/role/internal-elb"               = "1"
  }
}

# --------------------------------------------------
# 5. Isolated Database Subnets
# --------------------------------------------------

resource "aws_subnet" "database" {
  count = local.az_count

  vpc_id                  = aws_vpc.employiq.id
  cidr_block              = var.database_subnet_cidrs[count.index]
  availability_zone       = var.availability_zones[count.index]
  map_public_ip_on_launch = false

  tags = {
    Name = "${var.project_name}-database-${count.index + 1}"
    Tier = "Database"
  }
}

# --------------------------------------------------
# 6. Public Route Table
# --------------------------------------------------

resource "aws_route_table" "public" {
  vpc_id = aws_vpc.employiq.id

  tags = {
    Name = "${var.project_name}-public-rt"
  }
}

resource "aws_route" "public_internet" {
  route_table_id         = aws_route_table.public.id
  destination_cidr_block = "0.0.0.0/0"
  gateway_id             = aws_internet_gateway.employiq.id
}

resource "aws_route_table_association" "public" {
  count = local.az_count

  subnet_id      = aws_subnet.public[count.index].id
  route_table_id = aws_route_table.public.id
}

# --------------------------------------------------
# 7. One NAT Elastic IP
# --------------------------------------------------

resource "aws_eip" "nat" {
  domain = "vpc"

  tags = {
    Name = "${var.project_name}-nat-eip"
  }

  depends_on = [
    aws_internet_gateway.employiq
  ]
}

# --------------------------------------------------
# 8. One NAT Gateway in AZ 1
# --------------------------------------------------

resource "aws_nat_gateway" "employiq" {
  allocation_id = aws_eip.nat.id
  subnet_id     = aws_subnet.public[0].id

  connectivity_type = "public"

  tags = {
    Name = "${var.project_name}-nat"
  }

  depends_on = [
    aws_internet_gateway.employiq
  ]
}

# --------------------------------------------------
# 9. Private Application Route Tables
# One route table per AZ, both using the shared NAT
# --------------------------------------------------

resource "aws_route_table" "private_app" {
  count = local.az_count

  vpc_id = aws_vpc.employiq.id

  tags = {
    Name = "${var.project_name}-private-app-rt-${count.index + 1}"
  }
}

resource "aws_route" "private_app_nat" {
  count = local.az_count

  route_table_id         = aws_route_table.private_app[count.index].id
  destination_cidr_block = "0.0.0.0/0"
  nat_gateway_id         = aws_nat_gateway.employiq.id
}

resource "aws_route_table_association" "private_app" {
  count = local.az_count

  subnet_id      = aws_subnet.private_app[count.index].id
  route_table_id = aws_route_table.private_app[count.index].id
}

# --------------------------------------------------
# 10. Isolated Database Route Table
# No default internet route
# --------------------------------------------------

resource "aws_route_table" "database" {
  vpc_id = aws_vpc.employiq.id

  tags = {
    Name = "${var.project_name}-database-rt"
  }
}

resource "aws_route_table_association" "database" {
  count = local.az_count

  subnet_id      = aws_subnet.database[count.index].id
  route_table_id = aws_route_table.database.id
}

# --------------------------------------------------
# 11. S3 Gateway VPC Endpoint
# Reduces NAT usage for S3 traffic
# --------------------------------------------------

resource "aws_vpc_endpoint" "s3" {
  vpc_id            = aws_vpc.employiq.id
  service_name      = "com.amazonaws.${var.aws_region}.s3"
  vpc_endpoint_type = "Gateway"

  route_table_ids = aws_route_table.private_app[*].id

  tags = {
    Name = "${var.project_name}-s3-endpoint"
  }
}
