# Dedicated service account for the Cloud Run service.
resource "google_service_account" "cloudrun_sa" {
  project      = var.project_id
  account_id   = "atp-optimizer-cloudrun-sa"
  display_name = "atp-optimizer Cloud Run Service Account"
  description  = "Runtime identity for the atp-optimizer Cloud Run service."

  depends_on = [google_project_service.iam]
}

# Scoped to this specific secret only (not project-wide).
resource "google_secret_manager_secret_iam_member" "cloudrun_sa_secret_accessor" {
  project   = var.project_id
  secret_id = google_secret_manager_secret.nextbillion_api_key.secret_id
  role      = "roles/secretmanager.secretAccessor"
  member    = "serviceAccount:${google_service_account.cloudrun_sa.email}"
}

# Scoped to this specific repository only (not project-wide).
resource "google_artifact_registry_repository_iam_member" "cloudrun_sa_ar_reader" {
  project    = var.project_id
  location   = var.region
  repository = google_artifact_registry_repository.atp_optimizer.repository_id
  role       = "roles/artifactregistry.reader"
  member     = "serviceAccount:${google_service_account.cloudrun_sa.email}"
}

# Allow unauthenticated public invocation (required for a public web UI).
resource "google_cloud_run_v2_service_iam_member" "public_invoker" {
  project  = var.project_id
  location = var.region
  name     = google_cloud_run_v2_service.atp_optimizer.name
  role     = "roles/run.invoker"
  member   = "allUsers"
}
