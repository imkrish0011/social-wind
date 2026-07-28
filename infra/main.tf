data "aws_ssm_parameter" "amazon_linux_ami" {
  name = "/aws/service/ami-amazon-linux-latest/al2023-ami-hvm-x86_64-gp2"
}

data "aws_availability_zones" "available" {
  state = "available"
}

resource "aws_vpc" "main" {
  cidr_block           = var.vpc_cidr
  enable_dns_support   = true
  enable_dns_hostnames = true
  tags = {
    Name      = "${var.project_name}-vpc"
    Project   = var.project_name
    ManagedBy = "archviz"
  }
}

resource "aws_subnet" "public" {
  count                   = 2
  vpc_id                  = aws_vpc.main.id
  cidr_block              = cidrsubnet(var.public_subnet_cidr, 2, count.index)
  availability_zone       = data.aws_availability_zones.available.names[count.index]
  map_public_ip_on_launch = true
  tags = {
    Name      = "${var.project_name}-public-subnet-${count.index + 1}"
    Project   = var.project_name
    ManagedBy = "archviz"
  }
}

resource "aws_subnet" "private" {
  count             = 2
  vpc_id            = aws_vpc.main.id
  cidr_block        = cidrsubnet(var.private_subnet_cidr, 2, count.index)
  availability_zone = data.aws_availability_zones.available.names[count.index]
  tags = {
    Name      = "${var.project_name}-private-subnet-${count.index + 1}"
    Project   = var.project_name
    ManagedBy = "archviz"
  }
}

resource "aws_internet_gateway" "main" {
  vpc_id = aws_vpc.main.id
  tags = {
    Name      = "${var.project_name}-igw"
    Project   = var.project_name
    ManagedBy = "archviz"
  }
}

resource "aws_route_table" "public" {
  vpc_id = aws_vpc.main.id
  route {
    cidr_block = var.public_route_cidr
    gateway_id = aws_internet_gateway.main.id
  }
  tags = {
    Name      = "${var.project_name}-public-rt"
    Project   = var.project_name
    ManagedBy = "archviz"
  }
}

resource "aws_route_table_association" "public" {
  count          = 2
  subnet_id      = aws_subnet.public[count.index].id
  route_table_id = aws_route_table.public.id
}

resource "aws_eip" "nat" {
  domain     = "vpc"
  depends_on = [aws_internet_gateway.main]
  tags = {
    Name      = "${var.project_name}-nat-eip"
    Project   = var.project_name
    ManagedBy = "archviz"
  }
}

resource "aws_nat_gateway" "main" {
  allocation_id = aws_eip.nat.id
  subnet_id     = aws_subnet.public[0].id
  depends_on    = [aws_internet_gateway.main]
  tags = {
    Name      = "${var.project_name}-nat"
    Project   = var.project_name
    ManagedBy = "archviz"
  }
}

resource "aws_route_table" "private" {
  vpc_id = aws_vpc.main.id
  route {
    cidr_block     = var.private_route_cidr
    nat_gateway_id = aws_nat_gateway.main.id
  }
  tags = {
    Name      = "${var.project_name}-private-rt"
    Project   = var.project_name
    ManagedBy = "archviz"
  }
}

resource "aws_route_table_association" "private" {
  count          = 2
  subnet_id      = aws_subnet.private[count.index].id
  route_table_id = aws_route_table.private.id
}

# Compute

resource "aws_instance" "api_server" {
  ami           = data.aws_ssm_parameter.amazon_linux_ami.value
  instance_type = var.api_server_instance_type
  subnet_id     = aws_subnet.public[0].id
  tags = merge({
    Name = "api_server"
  }, {
    Project   = var.project_name
    ManagedBy = "archviz"
  })
}

# Storage

resource "aws_db_instance" "postgresql" {
  identifier         = "postgresql"
  engine             = "postgres"
  engine_version     = var.postgresql_engine_version
  instance_class     = var.postgresql_instance_class
  allocated_storage  = var.postgresql_storage_size
  storage_type       = "gp3"
  username           = "dbadmin"
  manage_master_user_password = true
  skip_final_snapshot = true

  tags = {
    Project   = var.project_name
    ManagedBy = "archviz"
  }
}

resource "aws_security_group" "redis_sg" {
  name   = "redis-redis-sg"
  vpc_id = aws_vpc.main.id
  ingress {
    from_port   = 6379
    to_port     = 6379
    protocol    = "tcp"
    cidr_blocks = [var.vpc_cidr]
  }
}

resource "aws_elasticache_subnet_group" "redis_subnet_group" {
  name       = "redis-subnet-group"
  subnet_ids = [aws_subnet.private[0].id, aws_subnet.private[1].id]
}

resource "aws_elasticache_cluster" "redis" {
  cluster_id           = "redis"
  engine               = "redis"
  node_type            = "cache.t3.micro"
  num_cache_nodes      = 1
  parameter_group_name = "default.redis7"
  subnet_group_name    = aws_elasticache_subnet_group.redis_subnet_group.name
  security_group_ids   = [aws_security_group.redis_sg.id]

  tags = {
    Project   = var.project_name
    ManagedBy = "archviz"
  }
}

# Network Services

resource "aws_cloudfront_distribution" "cdn" {
  enabled = true
  origin {
    domain_name = var.cdn_origin_domain
    origin_id   = "cdn-origin"
    custom_origin_config {
      http_port              = 80
      https_port             = 443
      origin_protocol_policy = "https-only"
      origin_ssl_protocols   = ["TLSv1.2"]
    }
  }
  default_cache_behavior {
    target_origin_id       = "cdn-origin"
    viewer_protocol_policy = "redirect-to-https"
    allowed_methods        = ["GET", "HEAD"]
    cached_methods         = ["GET", "HEAD"]
    forwarded_values {
      query_string = false
      cookies { forward = "none" }
    }
  }
  restrictions { geo_restriction { restriction_type = "none" } }
  viewer_certificate { cloudfront_default_certificate = true }

  tags = {
    Project   = var.project_name
    ManagedBy = "archviz"
  }
}

# FRONTEND CLIENT: client-browser
# Web Browser â€” no direct Terraform resource mapping. Configure manually.
# Reason: This service is not currently supported by this Terraform generator.
# Suggestion: Configure the service manually or replace it with the closest supported AWS-managed service.
# Reason: client-browser represents an external client or statically hosted frontend.
# Suggestion: For AWS hosting, consider mapping this to an S3 Bucket + CloudFront Distribution.

resource "aws_api_gateway_rest_api" "api_gateway" {
  name = "api_gateway"

  tags = {
    Project   = var.project_name
    ManagedBy = "archviz"
  }
}

resource "aws_api_gateway_resource" "api_gateway_proxy" {
  rest_api_id = aws_api_gateway_rest_api.api_gateway.id
  parent_id   = aws_api_gateway_rest_api.api_gateway.root_resource_id
  path_part   = "{proxy+}"
}

resource "aws_api_gateway_method" "api_gateway_proxy_any" {
  rest_api_id   = aws_api_gateway_rest_api.api_gateway.id
  resource_id   = aws_api_gateway_resource.api_gateway_proxy.id
  http_method   = "ANY"
  authorization = "NONE"
}

resource "aws_api_gateway_integration" "api_gateway_proxy_integration" {
  rest_api_id             = aws_api_gateway_rest_api.api_gateway.id
  resource_id             = aws_api_gateway_resource.api_gateway_proxy.id
  http_method             = aws_api_gateway_method.api_gateway_proxy_any.http_method
  type                    = "HTTP_PROXY"
  integration_http_method = "ANY"
  uri                     = var.api_gateway_backend_uri
}

resource "aws_api_gateway_deployment" "api_gateway_prod" {
  rest_api_id = aws_api_gateway_rest_api.api_gateway.id
  depends_on  = [aws_api_gateway_integration.api_gateway_proxy_integration]
}

resource "aws_api_gateway_stage" "api_gateway_prod" {
  deployment_id = aws_api_gateway_deployment.api_gateway_prod.id
  rest_api_id   = aws_api_gateway_rest_api.api_gateway.id
  stage_name    = "prod"
}

resource "aws_api_gateway_method_settings" "api_gateway_settings" {
  rest_api_id = aws_api_gateway_rest_api.api_gateway.id
  stage_name  = aws_api_gateway_stage.api_gateway_prod.stage_name
  method_path = "*/*"
  settings {
    throttling_rate_limit  = var.api_gateway_rate_limit
    throttling_burst_limit = var.api_gateway_burst
  }
}