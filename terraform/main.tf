terraform {
  required_version = ">= 1.5.0"

  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 5.0"
    }
  }

  backend "local" {}
}

provider "google" {
  project = var.project_id
  region  = var.region
}

# Surfaces project number for use in IAM bindings without hard-coding it.
data "google_project" "project" {
  project_id = var.project_id
}
