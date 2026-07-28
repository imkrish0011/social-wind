variable "api_gateway_backend_uri" {
  description = "API Gateway backend integration URI"
  type        = string
  default     = "https://example.com"
}

variable "api_gateway_burst" {
  description = "API Gateway throttle burst"
  type        = number
  default     = 5000
}

variable "api_gateway_rate_limit" {
  description = "API Gateway rate limit (req/s)"
  type        = number
  default     = 10000
}

variable "api_server_instance_type" {
  description = "API Server EC2 instance type"
  type        = string
  default     = "t3.medium"
}

variable "aws_region" {
  description = "AWS region to deploy resources"
  type        = string
  default     = "us-east-1"
}

variable "cdn_origin_domain" {
  description = "CDN custom origin domain"
  type        = string
  default     = "origin.example.com"
}

variable "postgresql_engine_version" {
  description = "PostgreSQL engine version"
  type        = string
  default     = "15.4"
}

variable "postgresql_instance_class" {
  description = "PostgreSQL database instance class"
  type        = string
  default     = "db.t3.medium"
}

variable "postgresql_storage_size" {
  description = "PostgreSQL allocated storage"
  type        = number
  default     = 20
}

variable "private_route_cidr" {
  description = "CIDR block for private subnet egress routing"
  type        = string
  default     = "0.0.0.0/0"
}

variable "private_subnet_cidr" {
  description = "Private subnet CIDR block"
  type        = string
  default     = "10.0.2.0/24"
}

variable "project_name" {
  description = "Project name prefix"
  type        = string
  default     = "untitled_architecture"
}

variable "public_route_cidr" {
  description = "CIDR block for public internet access"
  type        = string
  default     = "0.0.0.0/0"
}

variable "public_subnet_cidr" {
  description = "Public subnet CIDR block"
  type        = string
  default     = "10.0.1.0/24"
}

variable "vpc_cidr" {
  description = "CIDR block for the VPC"
  type        = string
  default     = "10.0.0.0/16"
}