variable "project_id" {
  description = "GCP project ID to deploy into."
  type        = string
}

variable "region" {
  description = "GCP region for all resources."
  type        = string
  default     = "us-central1"
}

variable "image_tag" {
  description = "Docker image tag to deploy. Defaults to 'latest'; deploy.sh passes the git SHA."
  type        = string
  default     = "latest"
}

variable "service_name" {
  description = "Name of the Cloud Run service."
  type        = string
  default     = "atp-optimizer"
}

variable "min_instances" {
  description = "Minimum number of Cloud Run instances (0 = scale to zero)."
  type        = number
  default     = 0
}

variable "max_instances" {
  description = "Maximum number of Cloud Run instances."
  type        = number
  default     = 3
}

variable "memory" {
  description = "Memory allocated to each Cloud Run instance."
  type        = string
  default     = "512Mi"
}

variable "cpu" {
  description = "CPU allocated to each Cloud Run instance."
  type        = string
  default     = "1"
}
