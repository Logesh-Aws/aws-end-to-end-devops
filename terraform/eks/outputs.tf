output "cluster_name" {
  value = aws_eks_cluster.this.name
}

output "cluster_version" {
  value = aws_eks_cluster.this.version
}

output "cluster_endpoint" {
  value = aws_eks_cluster.this.endpoint
}

output "cluster_status" {
  value = aws_eks_cluster.this.status
}

output "node_group_name" {
  value = aws_eks_node_group.this.node_group_name
}

output "node_group_status" {
  value = aws_eks_node_group.this.status
}

output "node_role_arn" {
  value = aws_iam_role.eks_nodes.arn
}

output "oidc_provider_arn" {
  value = aws_iam_openid_connect_provider.eks.arn
}

output "private_app_subnet_ids" {
  value = local.private_app_subnet_ids
}

output "public_subnet_ids" {
  value = local.public_subnet_ids
}

output "database_subnet_ids" {
  value = local.database_subnet_ids
}

output "vpc_id" {
  value = local.vpc_id
}
