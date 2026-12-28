output "vpc_id" {
  description = "EmployIQ VPC ID"
  value       = aws_vpc.employiq.id
}

output "vpc_cidr" {
  description = "EmployIQ VPC CIDR"
  value       = aws_vpc.employiq.cidr_block
}

output "availability_zones" {
  description = "Availability Zones used by EmployIQ"
  value       = var.availability_zones
}

output "public_subnet_ids" {
  description = "Public subnet IDs"
  value       = aws_subnet.public[*].id
}

output "private_app_subnet_ids" {
  description = "Private application subnet IDs"
  value       = aws_subnet.private_app[*].id
}

output "database_subnet_ids" {
  description = "Private database subnet IDs"
  value       = aws_subnet.database[*].id
}

output "nat_gateway_id" {
  description = "NAT Gateway ID"
  value       = aws_nat_gateway.employiq.id
}

output "nat_gateway_public_ip" {
  description = "NAT Gateway Elastic IP"
  value       = aws_eip.nat.public_ip
}

output "s3_endpoint_id" {
  description = "S3 Gateway VPC Endpoint ID"
  value       = aws_vpc_endpoint.s3.id
}

output "public_route_table_id" {
  description = "Public route table ID"
  value       = aws_route_table.public.id
}

output "private_app_route_table_ids" {
  description = "Private application route table IDs"
  value       = aws_route_table.private_app[*].id
}

output "database_route_table_id" {
  description = "Database route table ID"
  value       = aws_route_table.database.id
}