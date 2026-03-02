resource "google_artifact_registry_repository" "atp_optimizer" {
  project       = var.project_id
  location      = var.region
  repository_id = "atp-optimizer"
  description   = "Docker images for the atp-optimizer Next.js application."
  format        = "DOCKER"

  depends_on = [google_project_service.artifactregistry]
}
